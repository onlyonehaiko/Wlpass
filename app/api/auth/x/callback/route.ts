import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

function base64url(input: Buffer) {
  return input.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function GET(req: NextRequest) {
  const clientId = process.env.X_CLIENT_ID?.trim();
  const secret = process.env.ADMIN_SECRET;
  const siteUrl = "https://wlpass-five.vercel.app";

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");

  if (!clientId || !secret) {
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
  let returnTo = "/connect";
  try {
    const decoded = JSON.parse(Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
    verifier = decoded.v;
    returnTo = decoded.r === "/signin" ? "/signin" : "/connect";
  } catch {
    return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=bad_state_payload`);
  }

  const redirectUri = `${siteUrl}/api/auth/x/callback`;

  try {
    const tokenRes = await fetch("https://api.x.com/2/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        code_verifier: verifier,
        client_id: clientId,
      }).toString(),
    });

    if (!tokenRes.ok) {
      const text = await tokenRes.text();
      return NextResponse.redirect(`${siteUrl}${returnTo}?x_error=1&detail=${encodeURIComponent(text.slice(0, 200))}`);
    }

    const tokenData = await tokenRes.json();

    const meRes = await fetch("https://api.x.com/2/users/me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!meRes.ok) {
      const text = await meRes.text();
      return NextResponse.redirect(`${siteUrl}${returnTo}?x_error=1&detail=${encodeURIComponent(text.slice(0, 200))}`);
    }

    const meData = await meRes.json();
    const username = meData.data?.username;

        const sessionPayload = base64url(Buffer.from(JSON.stringify({ h: username, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })));
    const sessionSig = base64url(crypto.createHmac("sha256", secret).update(sessionPayload).digest());
    const res = NextResponse.redirect(`${siteUrl}${returnTo}?x_handle=${encodeURIComponent(username)}`);
    res.cookies.set("wlpass_x_session", `${sessionPayload}.${sessionSig}`, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60, path: "/" });
    return res;
  } catch (e: any) {
    return NextResponse.redirect(`${siteUrl}${returnTo}?x_error=1&detail=${encodeURIComponent(e.message || "unknown")}`);
  }
}
