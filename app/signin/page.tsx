"use client";
import { useState } from "react";

export default function SignInPage() {
  const [wallet, setWallet] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [collections, setCollections] = useState<{ id: string; name: string }[] | null>(null);

  async function handleContinue() {
    setError("");
    setCollections(null);
    if (!wallet.trim()) {
      setError("Enter your wallet address first.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/creator-lookup?wallet=${encodeURIComponent(wallet.trim())}`);
      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }
      if (!res.ok) throw new Error(data.error || "Something went wrong.");

      if (data.collections.length === 1) {
        window.location.href = `/dashboard?collection=${data.collections[0].id}`;
      } else {
        setCollections(data.collections);
      }
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wlp-page">
      <div className="wlp-wrap">
        <h1 className="wlp-fade wlp-d1" style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, marginBottom: 8, textAlign: "center" }}>
          Sign in as a creator
        </h1>
        <p className="wlp-fade wlp-d1" style={{ fontSize: 14, color: "#6B6B72", textAlign: "center", margin: "0 0 26px" }}>
          Paste the wallet address you used when you set up your collection.
        </p>
        <input
          className="wlp-fade wlp-d2"
          value={wallet}
          onChange={(e) => setWallet(e.target.value)}
          placeholder="rPQ8f...2kLm"
          style={{ width: "100%", background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: "13px 14px", fontSize: 14, marginBottom: 14, boxSizing: "border-box", fontFamily: "monospace" }}
        />
        {error && <p style={{ color: "#C0392B", fontSize: 13, margin: "0 0 14px" }}>{error}</p>}
        <button
          className="wlp-fade wlp-d2"
          onClick={handleContinue}
          disabled={loading}
          style={{ width: "100%", background: "#2B4CFF", color: "#fff", border: "none", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: 15, borderRadius: 9, cursor: "pointer" }}
        >
          {loading ? "Looking up..." : "Continue"}
        </button>

        {collections && (
          <div style={{ marginTop: 20 }}>
            <p className="wlp-fade wlp-d3" style={{ fontSize: 13, color: "#6B6B72", marginBottom: 10 }}>
              You have {collections.length} collections, pick one:
            </p>
            {collections.map((c, i) => (
              <a
                key={c.id}
                href={`/dashboard?collection=${c.id}`}
                className="wlp-fade"
                style={{ animationDelay: `${0.35 + i * 0.1}s`, display: "block", padding: "14px 16px", border: "1px solid #E7E7EA", borderRadius: 9, marginBottom: 8, fontSize: 14, fontWeight: 600, color: "#0B0B0C", textDecoration: "none" }}
              >
                {c.name}
              </a>
            ))}
          </div>
        )}
      </div>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html, body { overflow-x: hidden; margin: 0; }
        .wlp-page { position: relative; background: #FAFAFB; min-height: 100vh; width: 100%; overflow-x: hidden; display: flex; align-items: center; justify-content: center; padding: 32px 20px; }
        .wlp-wrap { width: 100%; max-width: 420px; }
        .wlp-fade { opacity: 0; transform: translateY(14px); animation: wlp-fadeUp .7s ease forwards; }
        .wlp-d1 { animation-delay: .05s; } .wlp-d2 { animation-delay: .2s; } .wlp-d3 { animation-delay: .35s; }
        @keyframes wlp-fadeUp { to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
