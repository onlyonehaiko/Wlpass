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
    <div style={{ width: "100%", maxWidth: 460, margin: "0 auto", padding: "40px 24px 60px", textAlign: "center" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "#2B4CFF", background: "rgba(43,76,255,0.08)", padding: "6px 14px", borderRadius: 999, marginBottom: 22 }}>
        ● Live
      </div>

      <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, marginBottom: 6 }}>{data.collectionName}</h1>
      <p style={{ fontSize: 13, color: "#6B6B72", margin: "0 0 28px" }}>
        Your whitelist is live.
        <br />
        Anyone on your list can confirm it instantly with "Check my wallet."
      </p>

      <div style={{ border: "1px solid #E7E7EA", borderRadius: 10, padding: 16, marginBottom: 28 }}>
        <div style={{ fontSize: 11, color: "#6B6B72", marginBottom: 5 }}>Addresses</div>
        <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>{data.addressCount}</div>
      </div>

      <span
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
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <DashboardInner />
    </Suspense>
  );
}
