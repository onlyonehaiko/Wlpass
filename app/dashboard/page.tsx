"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Data = {
  collectionName: string;
  addressCount: number;
  addresses: string[];
};

function DashboardInner() {
  const params = useSearchParams();
  const collectionId = params.get("collection") || "";

  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddresses, setShowAddresses] = useState(false);

  useEffect(() => {
    if (!collectionId) {
      setError("Missing collection reference.");
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const res = await fetch(`/api/dashboard?collection=${collectionId}`);
        const text = await res.text();
        let json: any;
        try {
          json = JSON.parse(text);
        } catch {
          throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
        }
        if (!res.ok) throw new Error(`[${res.status}] ${json.error || "Unknown error"}`);
        setData(json);
      } catch (e: any) {
        setError(e.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    })();
  }, [collectionId]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ fontSize: 14, color: "#6B6B72" }}>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <p style={{ color: "#C0392B", fontSize: 14 }}>{error}</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="wlp-page">
      <div className="wlp-wrap">
        <div className="wlp-fade wlp-d1" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "#2B4CFF", background: "rgba(43,76,255,0.08)", padding: "6px 14px", borderRadius: 999, marginBottom: 22 }}>
          <span className="wlp-dot" />
          Live
        </div>

        <h1 className="wlp-fade wlp-d2" style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, marginBottom: 6 }}>{data.collectionName}</h1>
        <p className="wlp-fade wlp-d2" style={{ fontSize: 13, color: "#6B6B72", margin: "0 0 28px" }}>
          Your whitelist is live.
          <br />
          Anyone on your list can confirm it instantly with "Check my wallet."
        </p>

        <div className="wlp-fade wlp-d3" style={{ border: "1px solid #E7E7EA", borderRadius: 10, padding: 16, marginBottom: 28 }}>
          <div style={{ fontSize: 11, color: "#6B6B72", marginBottom: 5 }}>Addresses</div>
          <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>{data.addressCount}</div>
        </div>

        <span
          className="wlp-fade wlp-d4"
          onClick={() => setShowAddresses((v) => !v)}
          style={{ display: "block", fontSize: 13, color: "#6B6B72", cursor: "pointer" }}
        >
          {showAddresses ? "Hide address list" : "View address list"}
        </span>

        {showAddresses && (
          <div style={{ marginTop: 14, background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: 14, fontFamily: "monospace", fontSize: 12, color: "#6B6B72", lineHeight: 1.9, textAlign: "left", maxHeight: 220, overflowY: "auto" }}>
            {data.addresses.map((a, i) => (
              <div key={i}>{a}</div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html, body { overflow-x: hidden; margin: 0; }
        .wlp-page { position: relative; background: #FAFAFB; min-height: 100vh; width: 100%; overflow-x: hidden; }
        .wlp-wrap { width: 100%; max-width: 460px; margin: 0 auto; padding: 40px 24px 60px; text-align: center; }
        .wlp-fade { opacity: 0; transform: translateY(14px); animation: wlp-fadeUp .7s ease forwards; }
        .wlp-d1 { animation-delay: .05s; } .wlp-d2 { animation-delay: .2s; } .wlp-d3 { animation-delay: .35s; } .wlp-d4 { animation-delay: .5s; }
        @keyframes wlp-fadeUp { to { opacity: 1; transform: translateY(0); } }
        .wlp-dot { width: 6px; height: 6px; border-radius: 50%; background: #2B4CFF; display: inline-block; animation: wlp-pulse 1.8s ease-in-out infinite; }
        @keyframes wlp-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .5; transform: scale(0.8); } }
      `}</style>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <DashboardInner />
    </Suspense>
  );
}
