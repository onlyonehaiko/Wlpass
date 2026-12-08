import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const clientId = process.env.X_CLIENT_ID;
  const clientSecret = process.env.X_CLIENT_SECRET;
  const siteUrl = "https://wlpass-five.vercel.app";
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const storedState = req.cookies.get("x_oauth_state")?.value;
  const verifier = req.cookies.get("x_oauth_verifier")?.value;

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: "Missing X_CLIENT_ID or X_CLIENT_SECRET env var." }, { status: 500 });
  }
    if (!code || !state || !storedState || !verifier || state !== storedState) {
    const reason = !code ? "no_code" : !state ? "no_state" : !storedState ? "no_stored_state_cookie" : !verifier ? "no_verifier_cookie" : "state_mismatch";
    return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=${encodeURIComponent(reason)}`);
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
      }).toString(),
    });

    if (!tokenRes.ok) {
      const text = await tokenRes.text();
      return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=${encodeURIComponent(text.slice(0, 200))}`);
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

    const res = NextResponse.redirect(`${siteUrl}/connect?x_handle=${encodeURIComponent(username)}`);
    res.cookies.delete("x_oauth_verifier");
    res.cookies.delete("x_oauth_state");
    return res;
  } catch (e: any) {
    return NextResponse.redirect(`${siteUrl}/connect?x_error=1&detail=${encodeURIComponent(e.message || "unknown")}`);
  }
}
