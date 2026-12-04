import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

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

  const { collectionId, email } = body;
  if (!collectionId || !email) {
    return NextResponse.json({ error: "collectionId and email are required." }, { status: 400 });
  }

  const supabase = createClient(url, key);
  const { error } = await supabase
    .from("collections")
    .update({ notify_email: email })
    .eq("id", collectionId);

  if (error) {
    return NextResponse.json(
      { error: `Supabase error [${error.code || "?"}]: ${error.message}${error.hint ? ` — hint: ${error.hint}` : ""}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
