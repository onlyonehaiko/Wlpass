import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";
import crypto from "crypto";

function base64url(input: Buffer) {
  return input.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function POST(req: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const secret = process.env.ADMIN_SECRET;

  if (!url || !serviceKey || !secret) {
    return NextResponse.json(
      { error: `Missing env vars. SUPABASE_URL set: ${!!url}, SUPABASE_SERVICE_ROLE_KEY set: ${!!serviceKey}` },
      { status: 500 }
    );
  }

  const sessionCookie = req.cookies.get("wlpass_x_session")?.value;
  if (!sessionCookie || !sessionCookie.includes(".")) {
    return NextResponse.json({ error: "Not signed in. Please sign in with X again." }, { status: 401 });
  }
  const [sPayload, sSig] = sessionCookie.split(".");
  const expectedSig = base64url(crypto.createHmac("sha256", secret).update(sPayload).digest());
  if (sSig !== expectedSig) {
    return NextResponse.json({ error: "Invalid session. Please sign in with X again." }, { status: 401 });
  }
  let sessionHandle = "";
  try {
    const decoded = JSON.parse(Buffer.from(sPayload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
    if (decoded.exp < Date.now()) {
      return NextResponse.json({ error: "Session expired. Please sign in with X again." }, { status: 401 });
    }
    sessionHandle = decoded.h;
  } catch {
    return NextResponse.json({ error: "Invalid session. Please sign in with X again." }, { status: 401 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body was not valid JSON." }, { status: 400 });
  }

  const { collectionId, addresses } = body;
  if (!collectionId || !Array.isArray(addresses) || addresses.length === 0) {
    return NextResponse.json({ error: "collectionId and a non-empty addresses array are required." }, { status: 400 });
  }

  const supabase = createClient(url, serviceKey);

  const { data: collectionCheck, error: checkErr } = await supabase
    .from("collections")
    .select("socials")
    .eq("id", collectionId)
    .single();

  if (checkErr) {
    return NextResponse.json({ error: `Supabase error [${checkErr.code || "?"}]: ${checkErr.message}` }, { status: 500 });
  }
  if (collectionCheck.socials !== `https://x.com/${sessionHandle}`) {
    return NextResponse.json({ error: "This collection isn't linked to your X account." }, { status: 403 });
  }

  const { error: delErr } = await supabase.from("addresses").delete().eq("collection_id", collectionId);
  if (delErr) {
    return NextResponse.json(
      { error: `Supabase error [${delErr.code || "?"}]: ${delErr.message}${delErr.hint ? ` — hint: ${delErr.hint}` : ""}` },
      { status: 500 }
    );
  }

  const rows = addresses.map((address: string) => ({
    id: randomUUID(),
    collection_id: collectionId,
    address,
  }));

  const chunkSize = 500;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    const { error } = await supabase.from("addresses").insert(chunk);
    if (error) {
      return NextResponse.json(
        { error: `Supabase error [${error.code || "?"}]: ${error.message}${error.hint ? ` — hint: ${error.hint}` : ""}` },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ inserted: rows.length });
}
