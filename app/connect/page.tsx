"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ConnectPage() {
  const router = useRouter();
  const [wallet, setWallet] = useState("");
  const [name, setName] = useState("");
  const [socials, setSocials] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    setError("");
    if (!wallet.trim() || !name.trim()) {
      setError("Wallet address and collection name are required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/submit-collection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collectionName: name,
          socials,
          description,
          creatorWallet: wallet,
        }),
      });

      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }

      if (!res.ok) {
        throw new Error(`[${res.status}] ${data.error || "Unknown error"}`);
      }

      router.push(`/upload?collection=${data.id}`);
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wlp-page">
      <div className="wlp-wrap">
        <h1 className="wlp-fade wlp-d1" style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 23, marginBottom: 8 }}>
          Set up your collection
        </h1>
        <p className="wlp-fade wlp-d1" style={{ fontSize: 14, color: "#6B6B72", margin: "0 0 28px" }}>
          Tell us about the drop.
        </p>

        <div className="wlp-fade wlp-d2">
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 7 }}>Wallet address</label>
          <input
            value={wallet}
            onChange={(e) => setWallet(e.target.value)}
            placeholder="rPQ8f...2kLm"
            style={{ width: "100%", background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: "13px 14px", fontSize: 14, marginBottom: 18, boxSizing: "border-box" }}
          />

          <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 7 }}>Collection name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Odd Ones"
            style={{ width: "100%", background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: "13px 14px", fontSize: 14, marginBottom: 18, boxSizing: "border-box" }}
          />

          <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 7 }}>X or website, optional</label>
          <input
            value={socials}
            onChange={(e) => setSocials(e.target.value)}
            placeholder="x.com/yourcollection"
            style={{ width: "100%", background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: "13px 14px", fontSize: 14, marginBottom: 18, boxSizing: "border-box" }}
          />

          <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 7 }}>Short description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A line or two about the drop"
            style={{ width: "100%", minHeight: 84, background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: "13px 14px", fontSize: 14, marginBottom: 10, boxSizing: "border-box", fontFamily: "inherit" }}
          />

          {error && <p style={{ color: "#C0392B", fontSize: 13, margin: "8px 0", whiteSpace: "pre-wrap" }}>{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{ width: "100%", background: "#2B4CFF", color: "#fff", border: "none", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: 15, borderRadius: 9, cursor: "pointer", marginTop: 8 }}
          >
            {loading ? "Submitting..." : "Continue"}
          </button>
        </div>
      </div>

      <style>{`
        *, *::before, *::as::after { box-sizing: border-box; }
        html, body { overflow-x: hidden; margin: 0; }
        .wlp-page { position: relative; background: #FAFAFB; min-height: 100vh; width: 100%; overflow-x: hidden; }
        .wlp-wrap { width: 100%; max-width: 480px; margin: 0 auto; padding: 44px 24px 60px; }
        .wlp-fade { opacity: 0; transform: translateY(14px); animation: wlp-fadeUp .7s ease forwards; }
        .wlp-d1 { animation-delay: .05s; } .wlp-d2 { animation-delay: .2s; }
        @keyframes wlp-fadeUp { to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
