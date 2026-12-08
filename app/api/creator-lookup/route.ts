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

  const handle = req.nextUrl.searchParams.get("handle");
  if (!handle) {
    return NextResponse.json({ error: "Missing handle." }, { status: 400 });
  }

  const supabase = createClient(url, serviceKey);

  const { data, error } = await supabase
    .from("collections")
    .select("id, collection_name, created_at")
    .eq("socials", `https://x.com/${handle}`)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: `Supabase error [${error.code || "?"}]: ${error.message}${error.hint ? ` — hint: ${error.hint}` : ""}` },
      { status: 500 }
    );
  }

  if (!data || data.length === 0) {
    return NextResponse.json({ error: "No submission found for that X account." }, { status: 404 });
  }

  return NextResponse.json({
    collections: data.map((c: any) => ({ id: c.id, name: c.collection_name, createdAt: c.created_at })),
  });
}
