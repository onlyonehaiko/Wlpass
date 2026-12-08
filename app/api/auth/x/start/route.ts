import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

function base64url(input: Buffer) {
  return input.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function GET(req: NextRequest) {
  const clientId = process.env.X_CLIENT_ID?.trim();
  const secret = process.env.ADMIN_SECRET;
  const siteUrl = "https://wlpass-five.vercel.app";

  if (!clientId || !secret) {
    return NextResponse.json({ error: `Missing env vars. X_CLIENT_ID set: ${!!clientId}, ADMIN_SECRET set: ${!!secret}` }, { status: 500 });
  }

  const returnToRaw = req.nextUrl.searchParams.get("return_to") || "/connect";
  const returnTo = returnToRaw === "/signin" ? "/signin" : "/connect";

  const verifier = base64url(crypto.randomBytes(32));
  const challenge = base64url(crypto.createHash("sha256").update(verifier).digest());

  const payload = base64url(Buffer.from(JSON.stringify({ v: verifier, r: returnTo, n: crypto.randomBytes(8).toString("hex") })));
  const sig = base64url(crypto.createHmac("sha256", secret).update(payload).digest());
  const state = `${payload}.${sig}`;

  const redirectUri = `${siteUrl}/api/auth/x/callback`;

  const authUrl = new URL("https://x.com/i/oauth2/authorize");
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", "users.read tweet.read");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  return NextResponse.redirect(authUrl.toString());
}
