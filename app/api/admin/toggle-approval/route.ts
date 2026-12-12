import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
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

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body was not valid JSON." }, { status: 400 });
  }

  const { collectionId, approved } = body;
  if (!collectionId || typeof approved !== "boolean") {
    return NextResponse.json({ error: "collectionId and approved (boolean) are required." }, { status: 400 });
  }

  const supabase = createClient(url, serviceKey);
  const { error } = await supabase.from("collections").update({ approved }).eq("id", collectionId);

  if (error) {
    return NextResponse.json(
      { error: `Supabase error [${error.code || "?"}]: ${error.message}${error.hint ? ` — hint: ${error.hint}` : ""}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
