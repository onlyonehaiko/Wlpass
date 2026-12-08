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

  const supabase = createClient(url, serviceKey);

  const { data, error } = await supabase
    .from("collections")
    .select("id, collection_name, socials, created_at, addresses(count)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: `Supabase error [${error.code || "?"}]: ${error.message}${error.hint ? ` — hint: ${error.hint}` : ""}` },
      { status: 500 }
    );
  }

  const rows = (data || []).map((row: any) => ({
    id: row.id,
    collectionName: row.collection_name,
    socials: row.socials,
    createdAt: row.created_at,
    addressCount: row.addresses?.[0]?.count ?? 0,
  }));

  return NextResponse.json({ rows });
}
