import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const adminSecret = process.env.ADMIN_SECRET;

  const providedSecret = req.headers.get("x-admin-secret");
  if (!adminSecret || providedSecret !== adminSecret) {
    return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  }

  if (!url || !serviceKey) {
    return NextResponse.json(
      { error: `Missing env vars. SUPABASE_URL set: ${!!url}, SUPABASE_SERVICE_ROLE_KEY set: ${!!serviceKey}` },
      { status: 500 }
    );
  }

  const collectionId = req.nextUrl.searchParams.get("collection");
  if (!collectionId) {
    return NextResponse.json({ error: "Missing collection id." }, { status: 400 });
  }

  const supabase = createClient(url, serviceKey);

  const { data: collection, error: colErr } = await supabase
    .from("collections")
    .select("*")
    .eq("id", collectionId)
    .single();

  if (colErr) {
    return NextResponse.json(
      { error: `Supabase error [${colErr.code || "?"}]: ${colErr.message}${colErr.hint ? ` — hint: ${colErr.hint}` : ""}` },
      { status: 500 }
    );
  }

  const { data: addresses, error: addrErr } = await supabase
    .from("addresses")
    .select("address")
    .eq("collection_id", collectionId);

  if (addrErr) {
    return NextResponse.json(
      { error: `Supabase error [${addrErr.code || "?"}]: ${addrErr.message}${addrErr.hint ? ` — hint: ${addrErr.hint}` : ""}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    collection,
    addresses: (addresses || []).map((a: any) => a.address),
  });
}
