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

  const address = req.nextUrl.searchParams.get("address");
  if (!address) {
    return NextResponse.json({ error: "Missing address." }, { status: 400 });
  }

  const supabase = createClient(url, serviceKey);

  const { data, error } = await supabase
    .from("addresses")
    .select("collections(collection_name)")
    .eq("address", address.trim());

  if (error) {
    return NextResponse.json(
      { error: `Supabase error [${error.code || "?"}]: ${error.message}${error.hint ? ` — hint: ${error.hint}` : ""}` },
      { status: 500 }
    );
  }

  const matches = (data || [])
    .map((row: any) => row.collections?.collection_name)
    .filter(Boolean);

  return NextResponse.json({ matches });
}
