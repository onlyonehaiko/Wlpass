import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return NextResponse.json(
      { error: `Missing env vars. SUPABASE_URL set: ${!!url}, SUPABASE_SERVICE_ROLE_KEY set: ${!!serviceKey}` },
      { status: 500 }
    );
  }

  const supabase = createClient(url, serviceKey);

  const { data, error } = await supabase
    .from("collections")
    .select("id, collection_name, description, socials, created_at, addresses(count)")
    .eq("approved", true)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: `Supabase error [${error.code || "?"}]: ${error.message}${error.hint ? ` — hint: ${error.hint}` : ""}` },
      { status: 500 }
    );
  }

  const rows = (data || []).map((row: any) => ({
    id: row.id,
    name: row.collection_name,
    description: row.description,
    socials: row.socials,
    createdAt: row.created_at,
    addressCount: row.addresses?.[0]?.count ?? 0,
  }));

  return NextResponse.json({ rows });
}
