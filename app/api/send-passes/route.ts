import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Client, Wallet } from "xrpl";

export const maxDuration = 60;

const ADMIN_ADDRESS = "rHLaXQjDpYcp1KNKcfCYKnypE7eqXkuhpM";

export async function POST(req: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const xrplMnemonic = process.env.XRPL_MNEMONIC;

  if (!url || !serviceKey || !xrplMnemonic) {
    return NextResponse.json(
      {
        error: `Missing env vars. SUPABASE_URL set: ${!!url}, SUPABASE_SERVICE_ROLE_KEY set: ${!!serviceKey}, XRPL_MNEMONIC set: ${!!xrplMnemonic}`,
      },
      { status: 500 }
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body was not valid JSON." }, { status: 400 });
  }

  const { collectionId } = body;
  if (!collectionId) {
    return NextResponse.json({ error: "collectionId is required." }, { status: 400 });
  }

  const wallet = Wallet.fromMnemonic(xrplMnemonic);
  if (wallet.address !== ADMIN_ADDRESS) {
    return NextResponse.json(
      { error: `Mnemonic derives address ${wallet.address}, which does not match the expected admin address ${ADMIN_ADDRESS}. Refusing to proceed — check XRPL_MNEMONIC.` },
      { status: 500 }
    );
  }

  const supabase = createClient(url, serviceKey);

  const { data: collection, error: colErr } = await supabase
    .from("collections")
    .select("*")
    .eq("id", collectionId)
    .single();

  if (colErr) {
    return NextResponse.json({ error: `Supabase error [${colErr.code || "?"}]: ${colErr.message}` }, { status: 500 });
  }
  if (collection.status !== "ready") {
    return NextResponse.json({ error: `Collection status is "${collection.status}", must be "ready".` }, { status: 400 });
  }
  if (!collection.pass_image_url) {
    return NextResponse.json({ error: "No pass artwork uploaded." }, { status: 400 });
  }

  const { data: addresses, error: addrErr } = await supabase
    .from("addresses")
    .select("*")
    .eq("collection_id", collectionId)
    .eq("send_status", "pending");

  if (addrErr) {
    return NextResponse.json({ error: `Supabase error [${addrErr.code || "?"}]: ${addrErr.message}` }, { status: 500 });
  }
  if (!addresses || addresses.length === 0) {
    return NextResponse.json({ error: "No pending addresses to send to." }, { status: 400 });
  }

  const client = new Client("wss://xrplcluster.com");
  await client.connect();

  try {
    const taxon = parseInt(collectionId.replace(/-/g, "").slice(0, 8), 16) % 4294967295;
    const uriHex = Buffer.from(collection.pass_image_url, "utf8").toString("hex").toUpperCase();

    const mintTx = await client.submitAndWait(
      {
        TransactionType: "NFTokenMint",
        Account: wallet.address,
        URI: uriHex,
        NFTokenTaxon: taxon,
        Flags: 0,
      } as any,
      { wallet }
    );

    const mintMeta = mintTx.result.meta as any;
    if (!mintMeta || mintMeta.TransactionResult !== "tesSUCCESS") {
      throw new Error(`Mint failed: ${mintMeta?.TransactionResult || "unknown"}`);
    }

    const nftsResp = await client.request({ command: "account_nfts", account: wallet.address } as any);
    const minted = (nftsResp.result as any).account_nfts.find((n: any) => n.NFTokenTaxon === taxon);
    if (!minted) throw new Error("Could not locate minted NFT after mint transaction.");
    const nftId = minted.NFTokenID;

    let sentCount = 0;
    let failedCount = 0;

    for (const addr of addresses) {
      try {
        const offerTx = await client.submitAndWait(
          {
            TransactionType: "NFTokenCreateOffer",
            Account: wallet.address,
            NFTokenID: nftId,
            Amount: "0",
            Destination: addr.address,
            Flags: 1,
          } as any,
          { wallet }
        );
        const offerMeta = offerTx.result.meta as any;
        const ok = offerMeta?.TransactionResult === "tesSUCCESS";
        await supabase
          .from("addresses")
          .update({ send_status: ok ? "sent" : "failed", tx_hash: offerTx.result.hash })
          .eq("id", addr.id);
        if (ok) sentCount++;
        else failedCount++;
      } catch (e: any) {
        await supabase.from("addresses").update({ send_status: "failed" }).eq("id", addr.id);
        failedCount++;
      }
    }

    await supabase
      .from("collections")
      .update({ status: "sent", sent_at: new Date().toISOString() })
      .eq("id", collectionId);

    return NextResponse.json({ ok: true, nftId, sent: sentCount, failed: failedCount });
  } finally {
    await client.disconnect();
  }
}
