"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function LiveInner() {
  const params = useSearchParams();
  const collectionId = params.get("collection") || "";
  const [collectionName, setCollectionName] = useState("");

  useEffect(() => {
    if (!collectionId) return;
    (async () => {
      try {
        const res = await fetch(`/api/dashboard?collection=${collectionId}`);
        const data = await res.json();
        if (res.ok) setCollectionName(data.collectionName);
      } catch {
        // silent — name is cosmetic, page still works without it
      }
    })();
  }, [collectionId]);

  return (
    <div className="wlp-page">
      <div className="wlp-wrap">
        <div className="wlp-fade wlp-d1" style={{ width: 88, height: 88, margin: "0 auto 26px", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="wlp-ring" style={{ animationDelay: "0s" }} />
          <div className="wlp-ring" style={{ animationDelay: ".7s" }} />
          <div className="wlp-ring" style={{ animationDelay: "1.4s" }} />
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#2B4CFF", boxShadow: "0 0 0 6px rgba(43,76,255,0.12)" }} />
        </div>

        <div className="wlp-fade wlp-d2" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "#2B4CFF", background: "#fff", border: "1px solid rgba(43,76,255,0.18)", padding: "6px 14px", borderRadius: 999, marginBottom: 22 }}>
          ● Live
        </div>

        <h1 className="wlp-fade wlp-d3" style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, letterSpacing: "-0.02em", fontSize: 28, margin: "0 0 10px" }}>
          You're live
        </h1>

        <p className="wlp-fade wlp-d4" style={{ fontSize: 14, lineHeight: 1.6, color: "#5B5B68", margin: "0 0 30px" }}>
          {collectionName || "Your"} whitelist is live.
          <br />
          Anyone on your list can confirm it instantly with "Check my wallet."
        </p>

        <a
          className="wlp-fade wlp-d4"
          href={`/dashboard?collection=${collectionId}`}
          style={{ display: "block", width: "100%", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: 15, borderRadius: 999, background: "#2B4CFF", color: "#fff", boxShadow: "0 8px 20px rgba(43,76,255,0.28)", textDecoration: "none", textAlign: "center" }}
        >
          View dashboard
        </a>
      </div>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html, body { overflow-x: hidden; margin: 0; }
        .wlp-page { position: relative; background: #FAFAFB; min-height: 100vh; width: 100%; overflow-x: hidden; display: flex; align-items: center; justify-content: center; }
        .wlp-wrap { width: 100%; max-width: 420px; margin: 0 auto; padding: 32px 20px; text-align: center; }
        .wlp-fade { opacity: 0; transform: translateY(14px); animation: wlp-fadeUp .7s ease forwards; }
        .wlp-d1 { animation-delay: .05s; } .wlp-d2 { animation-delay: .2s; } .wlp-d3 { animation-delay: .35s; } .wlp-d4 { animation-delay: .5s; }
        @keyframes wlp-fadeUp { to { opacity: 1; transform: translateY(0); } }
        .wlp-ring { position: absolute; inset: 0; border-radius: 50%; border: 2px solid #2B4CFF; opacity: 0; animation: wlp-ring 2.2s ease-out infinite; }
        @keyframes wlp-ring { 0% { transform: scale(0.4); opacity: .55; } 100% { transform: scale(1.4); opacity: 0; } }
      `}</style>
    </div>
  );
}

export default function PendingPage() {
  return (
    <Suspense fallback={null}>
      <LiveInner />
    </Suspense>
  );
}
