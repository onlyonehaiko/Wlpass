import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

function base64url(input: Buffer) {
  return input.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function GET(req: NextRequest) {
    const clientId = process.env.X_CLIENT_ID?.trim();
  const clientSecret = process.env.X_CLIENT_SECRET?.trim();
  const secret = process.env.ADMIN_SECRET;
  const siteUrl = "https://wlpass-five.vercel.app";

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");

  if (!clientId || !clientSecret || !secret) {
    return NextResponse.json({ error: "Missing env vars." }, { status: 500 });
  }
  if (!code || !state) {
    return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=no_code_or_state`);
  }

  const parts = state.split(".");
  if (parts.length !== 2) {
    return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=bad_state_format`);
  }
  const [payload, sig] = parts;
  const expectedSig = base64url(crypto.createHmac("sha256", secret).update(payload).digest());
  if (sig !== expectedSig) {
    return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=state_signature_mismatch`);
  }

  let verifier: string;
  try {
    const decoded = JSON.parse(Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
    verifier = decoded.v;
  } catch {
    return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=bad_state_payload`);
  }

  const redirectUri = `${siteUrl}/api/auth/x/callback`;
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  try {
        const tokenRes = await fetch("https://api.twitter.com/2/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${basicAuth}`,
      },
            body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        code_verifier: verifier,
        client_id: clientId,
        client_secret: clientSecret,
      }).toString(),
    });

            if (!tokenRes.ok) {
      const text = await tokenRes.text();
      let decoded = "decode_failed";
      try {
        decoded = Buffer.from(clientId, "base64").toString("utf8");
      } catch {}
      const diag = `clientId_decoded=${decoded}|${text.slice(0, 150)}`;
      return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=${encodeURIComponent(diag)}`);
    }

    const tokenData = await tokenRes.json();

    const meRes = await fetch("https://api.twitter.com/2/users/me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!meRes.ok) {
      const text = await meRes.text();
      return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=${encodeURIComponent(text.slice(0, 200))}`);
    }

    const meData = await meRes.json();
    const username = meData.data?.username;

    return NextResponse.redirect(`${siteUrl}/connect?x_handle=${encodeURIComponent(username)}`);
  } catch (e: any) {
    return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=${encodeURIComponent(e.message || "unknown")}`);
  }
}
