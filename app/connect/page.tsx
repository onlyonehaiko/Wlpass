"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function ConnectInner() {
  const router = useRouter();
  const params = useSearchParams();
  const xHandle = params.get("x_handle") || "";
  const xError = params.get("x_error");
const xErrorDetail = params.get("detail");
  const [wallet, setWallet] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    setError("");
        if (!wallet.trim() || !name.trim()) {
      setError("Wallet address and collection name are required.");
      return;
    }
    if (!xHandle) {
      setError("Connect your X account first.");
      return;
    }
    if (!xHandle) {
      setError("Connect your X account first.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/submit-collection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collectionName: name,
          socials: `https://x.com/${xHandle}`,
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
      console.error(e);
      setError("Something went wrong. Please try again.");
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

          <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 7 }}>Connect X</label>
          {xHandle ? (
            <div style={{ width: "100%", background: "rgba(26,138,76,0.08)", border: "1px solid rgba(26,138,76,0.25)", borderRadius: 9, padding: "13px 14px", fontSize: 14, marginBottom: 8, color: "#1A8A4C", fontWeight: 600 }}>
              ✓ Connected as @{xHandle}
            </div>
          ) : (
                        <a
              href="/api/auth/x/start?return_to=/connect"
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", background: "#0B0B0C", color: "#fff", borderRadius: 9, padding: "13px 14px", fontSize: 14, fontWeight: 700, marginBottom: 8, textDecoration: "none", boxSizing: "border-box" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><path d="M18.9 2H22l-7.6 8.7L23 22h-7.1l-5.5-7.2L4 22H1l8.1-9.3L1 2h7.3l5 6.6L18.9 2zm-1.2 18h1.9L7.3 3.9H5.3L17.7 20z"/></svg>
              Connect X
            </a>
          )}
          {xError && (
  <p style={{ color: "#C0392B", fontSize: 12, margin: "0 0 10px" }}>
    Couldn't verify your X account, try again.
    {xErrorDetail && <><br />Detail: {xErrorDetail}</>}
  </p>
)}
          <p style={{ fontSize: 12, color: "#9A9AA0", margin: "0 0 18px" }}>
            Required. This confirms it's really you, so no one else can submit a list under your name.
          </p>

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
        *, *::before, *::after { box-sizing: border-box; }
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

export default function ConnectPage() {
  return (
    <Suspense fallback={null}>
      <ConnectInner />
    </Suspense>
  );
}
