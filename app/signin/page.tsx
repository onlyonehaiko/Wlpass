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
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 20px" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, marginBottom: 8, textAlign: "center" }}>
          Sign in as a creator
        </h1>
        <p style={{ fontSize: 14, color: "#6B6B72", textAlign: "center", margin: "0 0 26px" }}>
          Paste the wallet address you used when you set up your collection.
        </p>
        <input
          value={wallet}
          onChange={(e) => setWallet(e.target.value)}
          placeholder="rPQ8f...2kLm"
          style={{ width: "100%", background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: "13px 14px", fontSize: 14, marginBottom: 14, boxSizing: "border-box", fontFamily: "monospace" }}
        />
        {error && <p style={{ color: "#C0392B", fontSize: 13, margin: "0 0 14px" }}>{error}</p>}
        <button
          onClick={handleContinue}
          disabled={loading}
          style={{ width: "100%", background: "#2B4CFF", color: "#fff", border: "none", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: 15, borderRadius: 9, cursor: "pointer" }}
        >
          {loading ? "Looking up..." : "Continue"}
        </button>

        {collections && (
          <div style={{ marginTop: 20 }}>
            <p style={{ fontSize: 13, color: "#6B6B72", marginBottom: 10 }}>You have {collections.length} collections, pick one:</p>
            {collections.map((c) => (
              <a
                key={c.id}
                href={`/dashboard?collection=${c.id}`}
                style={{ display: "block", padding: "14px 16px", border: "1px solid #E7E7EA", borderRadius: 9, marginBottom: 8, fontSize: 14, fontWeight: 600, color: "#0B0B0C", textDecoration: "none" }}
              >
                {c.name}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
