"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Data = {
  collectionName: string;
  addressCount: number;
  addresses: string[];
};

const XRPL_ADDR_RE = /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/;

function parseAddresses(raw: string) {
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  const seen = new Set<string>();
  const valid: string[] = [];
  const issues: string[] = [];

  lines.forEach((line, idx) => {
    const addr = line.split(",")[0].trim();
    if (!addr) {
      issues.push(`Line ${idx + 1}, empty value`);
      return;
    }
    if (!XRPL_ADDR_RE.test(addr)) {
      issues.push(`Line ${idx + 1}, "${addr.slice(0, 14)}" doesn't look like a valid XRPL address`);
      return;
    }
    if (seen.has(addr)) {
      issues.push(`Line ${idx + 1}, duplicate`);
      return;
    }
    seen.add(addr);
    valid.push(addr);
  });

  return { valid, issues, total: lines.length };
}

function DashboardInner() {
  const params = useSearchParams();
  const collectionId = params.get("collection") || "";

  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddresses, setShowAddresses] = useState(false);

  const [editing, setEditing] = useState(false);
  const [raw, setRaw] = useState("");
  const [parsed, setParsed] = useState<{ valid: string[]; issues: string[]; total: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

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

  function startEditing() {
    if (!data) return;
    setRaw(data.addresses.join("\n"));
    setParsed(parseAddresses(data.addresses.join("\n")));
    setSaveMsg("");
    setEditing(true);
  }

  function handleRawChange(value: string) {
    setRaw(value);
    setParsed(value.trim() ? parseAddresses(value) : null);
  }

  async function handleSave() {
    setSaveMsg("");
    if (!parsed || parsed.valid.length === 0) {
      setSaveMsg("No valid addresses to save.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/edit-addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collectionId, addresses: parsed.valid }),
      });
      const text = await res.text();
      let json: any;
      try {
        json = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }
      if (!res.ok) throw new Error(json.error || "Unknown error");
      setData((prev) => (prev ? { ...prev, addresses: parsed.valid, addressCount: parsed.valid.length } : prev));
      setEditing(false);
    } catch (e: any) {
      setSaveMsg(e.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

    if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", gap: 8 }}>
          <span className="wlp-loaddot" style={{ animationDelay: "0s" }} />
          <span className="wlp-loaddot" style={{ animationDelay: ".2s" }} />
          <span className="wlp-loaddot" style={{ animationDelay: ".4s" }} />
        </div>
        <style>{`
          .wlp-loaddot { width: 9px; height: 9px; border-radius: 50%; background: #2B4CFF; display: inline-block; animation: wlp-loadpulse 1.2s ease-in-out infinite; }
          @keyframes wlp-loadpulse { 0%, 80%, 100% { opacity: .3; background: #9DB8FF; transform: scale(0.85); } 40% { opacity: 1; background: #2B4CFF; transform: scale(1); } }
        `}</style>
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

        {!editing && (
          <>
            <div className="wlp-fade wlp-d3" style={{ border: "1px solid #E7E7EA", borderRadius: 10, padding: 16, marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: "#6B6B72", marginBottom: 5 }}>Addresses</div>
              <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>{data.addressCount}</div>
            </div>

            <button
              className="wlp-fade wlp-d4"
              onClick={startEditing}
              style={{ width: "100%", background: "#fff", border: "1px solid #E7E7EA", color: "#0B0B0C", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: 14, borderRadius: 9, cursor: "pointer", marginBottom: 14 }}
            >
              Edit list
            </button>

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
          </>
        )}

        {editing && (
          <div style={{ textAlign: "left" }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 7 }}>Edit your address list</label>
            <textarea
              value={raw}
              onChange={(e) => handleRawChange(e.target.value)}
              style={{ width: "100%", minHeight: 160, background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: "13px 14px", fontSize: 13, fontFamily: "monospace", boxSizing: "border-box", marginBottom: 14 }}
            />

            {parsed && (
              <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                <div style={{ flex: 1, borderRadius: 9, padding: "10px 12px", fontSize: 13, fontWeight: 600, background: "rgba(26,138,76,0.08)", color: "#1A8A4C" }}>
                  {parsed.valid.length} valid
                </div>
                {parsed.issues.length > 0 && (
                  <div style={{ flex: 1, borderRadius: 9, padding: "10px 12px", fontSize: 13, fontWeight: 600, background: "rgba(181,121,12,0.08)", color: "#B5790C" }}>
                    {parsed.issues.length} need a fix
                  </div>
                )}
              </div>
            )}

            {saveMsg && <p style={{ color: "#C0392B", fontSize: 13, marginBottom: 12 }}>{saveMsg}</p>}

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={handleSave}
                disabled={saving || !parsed || parsed.valid.length === 0}
                style={{ flex: 1, background: "#2B4CFF", color: "#fff", border: "none", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: 14, borderRadius: 9, cursor: "pointer", opacity: saving || !parsed || parsed.valid.length === 0 ? 0.6 : 1 }}
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
              <button
                onClick={() => setEditing(false)}
                disabled={saving}
                style={{ flex: 1, background: "#fff", border: "1px solid #E7E7EA", color: "#0B0B0C", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: 14, borderRadius: 9, cursor: "pointer" }}
              >
                Cancel
              </button>
            </div>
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
