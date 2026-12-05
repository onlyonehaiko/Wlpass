"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const tokens = {
  ink: "#0B0B0C",
  sub: "#6B6B72",
  line: "#E7E7EA",
  accent: "#2B4CFF",
  surface: "#F7F7F8",
};

export default function SignInPage() {
  const router = useRouter();
  const [wallet, setWallet] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleContinue() {
    setError("");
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

      if (data.status === "pending") {
        router.push(`/pending?collection=${data.id}`);
      } else {
        router.push(`/dashboard?collection=${data.id}`);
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
        <p style={{ fontSize: 14, color: tokens.sub, textAlign: "center", margin: "0 0 26px" }}>
          Paste the wallet address you used when you set up your collection.
        </p>
        <input
          value={wallet}
          onChange={(e) => setWallet(e.target.value)}
          placeholder="rPQ8f...2kLm"
          style={{ width: "100%", background: tokens.surface, border: `1px solid ${tokens.line}`, borderRadius: 9, padding: "13px 14px", fontSize: 14, marginBottom: 14, boxSizing: "border-box", fontFamily: "monospace" }}
        />
        {error && <p style={{ color: "#C0392B", fontSize: 13, margin: "0 0 14px" }}>{error}</p>}
        <button
          onClick={handleContinue}
          disabled={loading}
          style={{ width: "100%", background: tokens.accent, color: "#fff", border: "none", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: 15, borderRadius: 9, cursor: "pointer" }}
        >
          {loading ? "Looking up..." : "Continue"}
        </button>
      </div>
    </div>
  );
}
