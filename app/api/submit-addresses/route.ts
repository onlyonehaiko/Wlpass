import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json(
      { error: `Missing env vars. SUPABASE_URL set: ${!!url}, SUPABASE_ANON_KEY set: ${!!key}` },
      { status: 500 }
    );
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

  const supabase = createClient(url, key);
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
