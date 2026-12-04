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

  const formData = await req.formData();
  const collectionId = formData.get("collectionId") as string | null;
  const file = formData.get("passImage") as File | null;

  if (!collectionId || !file) {
    return NextResponse.json({ error: "collectionId and passImage are required." }, { status: 400 });
  }

  const supabase = createClient(url, serviceKey);

  const ext = (file.name.split(".").pop() || "png").toLowerCase();
  const path = `${collectionId}.${ext}`;
  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from("pass-art")
    .upload(path, Buffer.from(arrayBuffer), { contentType: file.type || "image/png", upsert: true });

  if (uploadError) {
    return NextResponse.json({ error: `Storage error: ${uploadError.message}` }, { status: 500 });
  }

  const { data: pub } = supabase.storage.from("pass-art").getPublicUrl(path);

  const { error: updateError } = await supabase
    .from("collections")
    .update({ pass_image_url: pub.publicUrl, status: "ready", finalized_at: new Date().toISOString() })
    .eq("id", collectionId);

  if (updateError) {
    return NextResponse.json(
      { error: `Supabase error [${updateError.code || "?"}]: ${updateError.message}${updateError.hint ? ` — hint: ${updateError.hint}` : ""}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, passImageUrl: pub.publicUrl });
}
