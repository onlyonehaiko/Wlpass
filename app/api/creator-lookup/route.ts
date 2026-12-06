import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return NextResponse.json(
      { error: `Missing env vars. SUPABASE_URL set: ${!!url}, SUPABASE_SERVICE_ROLE_KEY set: ${!!serviceKey}` },
      { status: 500 }
    );
  }

  const wallet = req.nextUrl.searchParams.get("wallet");
  if (!wallet) {
    return NextResponse.json({ error: "Missing wallet address." }, { status: 400 });
  }

  const supabase = createClient(url, serviceKey);

  const { data, error } = await supabase
    .from("collections")
    .select("id, collection_name, created_at")
    .eq("creator_wallet", wallet.trim())
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: `Supabase error [${error.code || "?"}]: ${error.message}${error.hint ? ` — hint: ${error.hint}` : ""}` },
      { status: 500 }
    );
  }

  if (!data || data.length === 0) {
    return NextResponse.json({ error: "No submission found for that wallet address." }, { status: 404 });
  }

  return NextResponse.json({
    collections: data.map((c: any) => ({ id: c.id, name: c.collection_name, createdAt: c.created_at })),
  });
}
