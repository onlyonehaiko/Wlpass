"use client";
import { useState } from "react";

export default function CheckWalletPage() {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<string[] | null>(null);
  const [error, setError] = useState("");

  async function handleCheck() {
    setError("");
    setMatches(null);
    const trimmed = address.trim();
    if (!trimmed) {
      setError("Enter an address first.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/check-wallet?address=${encodeURIComponent(trimmed)}`);
      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setMatches(data.matches);
    } catch (e: any) {
      console.error(e);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wlp-page">
      <div className="wlp-wrap">
        <a href="/" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "#6B6B72", textDecoration: "none", marginBottom: 20 }}>
          ← WL Pass
        </a>
        <div style={{ textAlign: "center" }}>
          <h1 className="wlp-fade wlp-d1" style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 23, margin: "0 0 10px" }}>
            Check my wallet
          </h1>
          <p className="wlp-fade wlp-d2" style={{ fontSize: 14, color: "#5B5B68", margin: "0 0 26px" }}>
            Paste any address to see which collections have you on their whitelist.
          </p>

          <div className="wlp-fade wlp-d3" style={{ display: "flex", gap: 10, marginBottom: 20 }}>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="rN4aBcD9f...8pQ2"
              style={{ flex: 1, background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: "0 14px", height: 48, fontSize: 13, fontFamily: "monospace" }}
            />
            <button
              onClick={handleCheck}
              disabled={loading}
              style={{ background: "#2B4CFF", color: "#fff", border: "none", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: "0 20px", borderRadius: 9, cursor: "pointer" }}
            >
              {loading ? "Checking..." : "Check"}
            </button>
          </div>

          {error && <p style={{ color: "#C0392B", fontSize: 13, marginBottom: 16 }}>{error}</p>}

          {matches && matches.length > 0 && (
            <>
              {matches.map((name, i) => (
                <div key={i} style={{ border: "1px solid #E7E7EA", borderRadius: 12, padding: 18, display: "flex", alignItems: "center", gap: 14, textAlign: "left", marginBottom: 10 }}>
                  <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(26,138,76,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ color: "#1A8A4C", fontSize: 18 }}>✓</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>You're whitelisted for {name}</div>
                    <div style={{ fontSize: 12, color: "#5B5B68" }}>This address is on the creator's submitted list.</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {matches && matches.length === 0 && (
            <div style={{ border: "1px solid #E7E7EA", borderRadius: 12, padding: 18, fontSize: 13, color: "#5B5B68" }}>
              No matches found for any active collection.
            </div>
          )}
        </div>
      </div>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html, body { overflow-x: hidden; margin: 0; }
        .wlp-page { position: relative; background: #FAFAFB; min-height: 100vh; width: 100%; overflow-x: hidden; }
        .wlp-wrap { width: 100%; max-width: 480px; margin: 0 auto; padding: 60px 24px; }
        .wlp-fade { opacity: 0; transform: translateY(14px); animation: wlp-fadeUp .7s ease forwards; }
        .wlp-d1 { animation-delay: .05s; } .wlp-d2 { animation-delay: .2s; } .wlp-d3 { animation-delay: .35s; }
        @keyframes wlp-fadeUp { to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
