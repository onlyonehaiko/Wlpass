import Link from "next/link";

const tokens = {
  ink: "#0B0B0C",
  sub: "#6B6B72",
  line: "#E7E7EA",
  accent: "#2B4CFF",
};

export default function LandingPage() {
  return (
    <div style={{ width: "100%", maxWidth: 1040, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 24px", borderBottom: `1px solid ${tokens.line}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg width="28" height="24" viewBox="0 0 40 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#9DB8FF" />
                <stop offset="100%" stopColor="#2B4CFF" />
              </linearGradient>
            </defs>
            <path d="M14 0L4 32H0L10 0H14Z" fill="url(#logoGrad)" />
            <path d="M28 0L18 32H14L24 0H28Z" fill="url(#logoGrad)" />
          </svg>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: "0.5px" }}>PASS</span>
        </div>
        <Link href="/check" style={{ fontSize: 14, color: tokens.sub, textDecoration: "none" }}>
          Check my wallet
        </Link>
      </div>

      <div style={{ padding: "56px 24px 40px" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: tokens.accent, background: "rgba(43,76,255,0.08)", padding: "6px 12px", borderRadius: 999, marginBottom: 20 }}>
          Soulbound whitelist tickets
        </div>
        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "clamp(32px, 6vw, 52px)", lineHeight: 1.1, margin: 0 }}>
          Know you are in,
          <br />
          before mint day.
        </h1>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: tokens.sub, margin: "20px 0 28px", maxWidth: 520 }}>
          A creator picks their whitelist. You get a ticket sent straight to your wallet, verifiable on chain, with no DMs and no guessing until the mint goes live.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link
            href="/connect"
            style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: "15px 24px", borderRadius: 9, flex: "1 1 180px", textAlign: "center", background: tokens.accent, color: "#fff", textDecoration: "none" }}
          >
            Apply as a creator
          </Link>
          <Link
            href="/check"
            style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: "15px 24px", borderRadius: 9, flex: "1 1 180px", textAlign: "center", background: "#fff", color: tokens.ink, border: `1px solid ${tokens.line}`, textDecoration: "none" }}
          >
            Check my wallet
          </Link>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 1, background: tokens.line, margin: "48px 24px 56px", border: `1px solid ${tokens.line}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ background: "#fff", padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 600, margin: "12px 0 6px" }}>No gambling</div>
          <div style={{ fontSize: 13, lineHeight: 1.55, color: tokens.sub }}>See the ticket in your wallet. That is your confirmation, nothing else needed.</div>
        </div>
        <div style={{ background: "#fff", padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 600, margin: "12px 0 6px" }}>No DMs, ever</div>
          <div style={{ fontSize: 13, lineHeight: 1.55, color: tokens.sub }}>A ticket only ever appears in your wallet. Anyone messaging you about it is a scam.</div>
        </div>
        <div style={{ background: "#fff", padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 600, margin: "12px 0 6px" }}>Verifiable by anyone</div>
          <div style={{ fontSize: 13, lineHeight: 1.55, color: tokens.sub }}>Every ticket is public on the ledger, so no one has to take a creator's word for it.</div>
        </div>
      </div>
    </div>
  );
}
