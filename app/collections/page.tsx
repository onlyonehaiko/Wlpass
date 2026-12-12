"use client";
import { useEffect, useState } from "react";

type Row = {
  id: string;
  name: string;
  description: string | null;
  socials: string | null;
  createdAt: string;
  addressCount: number;
};

export default function CollectionsPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/public-collections");
        const text = await res.text();
        let data: any;
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
        }
        if (!res.ok) throw new Error(data.error || "Something went wrong.");
        setRows(data.rows);
      } catch (e: any) {
        console.error(e);
        setError("Something went wrong. Please try again.");
      }
    })();
  }, []);

  return (
    <div className="wlp-page">
      <div className="wlp-wrap">
        <a href="/" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "#6B6B72", textDecoration: "none", marginBottom: 20 }}>
          ← WL Pass
        </a>
        <h1 className="wlp-fade wlp-d1" style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 23, margin: "0 0 8px" }}>
          Live collections
        </h1>
        <p className="wlp-fade wlp-d1" style={{ fontSize: 14, color: "#6B6B72", margin: "0 0 26px" }}>
          Browse collections currently checkable with "Check my wallet."
        </p>

        {error && <p style={{ color: "#C0392B", fontSize: 13, marginBottom: 16 }}>{error}</p>}
        {rows && rows.length === 0 && <p style={{ fontSize: 14, color: "#6B6B72" }}>No collections listed yet.</p>}

        {rows &&
          rows.map((row, i) => (
            <div
              key={row.id}
              className="wlp-fade"
              style={{ animationDelay: `${0.2 + i * 0.08}s`, border: "1px solid #E7E7EA", borderRadius: 12, padding: 18, marginBottom: 10, background: "#fff" }}
            >
              <div style={{ fontSize: 15, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", marginBottom: 4 }}>{row.name}</div>
              {row.description && <div style={{ fontSize: 13, color: "#6B6B72", marginBottom: 8 }}>{row.description}</div>}
              <div style={{ display: "flex", gap: 14, fontSize: 12, color: "#9A9AA0", flexWrap: "wrap" }}>
                {row.socials && <span>{row.socials.replace("https://x.com/", "@")}</span>}
                <span>{row.addressCount} addresses</span>
              </div>
            </div>
          ))}
      </div>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html, body { overflow-x: hidden; margin: 0; }
        .wlp-page { position: relative; background: #FAFAFB; min-height: 100vh; width: 100%; overflow-x: hidden; }
        .wlp-wrap { width: 100%; max-width: 560px; margin: 0 auto; padding: 44px 24px 60px; }
        .wlp-fade { opacity: 0; transform: translateY(14px); animation: wlp-fadeUp .7s ease forwards; }
        .wlp-d1 { animation-delay: .05s; }
        @keyframes wlp-fadeUp { to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
