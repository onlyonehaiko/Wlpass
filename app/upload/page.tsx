"use client";
import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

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

function UploadInner() {
  const params = useSearchParams();
  const router = useRouter();
  const collectionId = params.get("collection") || "";

  const [fileName, setFileName] = useState("");
  const [raw, setRaw] = useState("");
  const [parsed, setParsed] = useState<{ valid: string[]; issues: string[]; total: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      setRaw(text);
      setParsed(parseAddresses(text));
    };
    reader.readAsText(file);
  }

  function handlePaste(value: string) {
    setRaw(value);
    setParsed(value.trim() ? parseAddresses(value) : null);
  }

  async function handleSubmit() {
    setError("");
    if (!collectionId) {
      setError("Missing collection, go back and set up your collection first.");
      return;
    }
    if (!parsed || parsed.valid.length === 0) {
      setError("No valid addresses to submit.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/submit-addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collectionId, addresses: parsed.valid }),
      });
      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }
      if (!res.ok) throw new Error(`[${res.status}] ${data.error || "Unknown error"}`);
      router.push(`/pending?collection=${collectionId}`);
        } catch (e: any) {
      console.error(e);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="wlp-page">
      <div className="wlp-wrap">
        <h1 className="wlp-fade wlp-d1" style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 23, marginBottom: 8 }}>
          Upload your address list
        </h1>
        <p className="wlp-fade wlp-d1" style={{ fontSize: 14, color: "#6B6B72", margin: "0 0 26px" }}>
          Paste or upload the wallets you selected, in a plain CSV or text file. This is the exact list people's wallets get matched against on "Check my wallet," so double check it, it goes live as soon as you upload it.
        </p>

        <label
          className="wlp-fade wlp-d2"
          style={{ display: "block", border: "1px dashed #C7CCDD", background: "#F7F7F8", borderRadius: 12, padding: "34px 20px", textAlign: "center", marginBottom: 22, cursor: "pointer" }}
        >
          <input type="file" accept=".csv,.txt" onChange={handleFile} style={{ display: "none" }} />
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{fileName || "Tap to choose a file"}</div>
          <div style={{ fontSize: 12, color: "#6B6B72" }}>
            {parsed ? `${parsed.total} lines found` : "CSV or TXT, one address per line"}
          </div>
        </label>

        <div className="wlp-fade wlp-d2">
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 7 }}>Or paste addresses directly</label>
          <textarea
            value={raw}
            onChange={(e) => handlePaste(e.target.value)}
            placeholder={"rN4a...8X\nrPQ8f...2kLm"}
            style={{ width: "100%", minHeight: 120, background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: "13px 14px", fontSize: 13, fontFamily: "monospace", boxSizing: "border-box", marginBottom: 18 }}
          />
        </div>

        {parsed && (
          <div className="wlp-fade wlp-d3">
            <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
              <div style={{ flex: 1, borderRadius: 9, padding: "12px 14px", fontSize: 13, fontWeight: 600, background: "rgba(26,138,76,0.08)", color: "#1A8A4C" }}>
                {parsed.valid.length} valid
              </div>
              {parsed.issues.length > 0 && (
                <div style={{ flex: 1, borderRadius: 9, padding: "12px 14px", fontSize: 13, fontWeight: 600, background: "rgba(181,121,12,0.08)", color: "#B5790C" }}>
                  {parsed.issues.length} need a fix
                </div>
              )}
            </div>

            {parsed.issues.length > 0 && (
              <div style={{ background: "#F7F7F8", border: "1px solid #E7E7EA", borderRadius: 9, padding: 14, fontFamily: "monospace", fontSize: 12, color: "#6B6B72", lineHeight: 1.9, marginBottom: 26 }}>
                {parsed.issues.slice(0, 10).map((issue, i) => (
                  <div key={i}>{issue}</div>
                ))}
                {parsed.issues.length > 10 && <div>+ {parsed.issues.length - 10} more</div>}
              </div>
            )}
          </div>
        )}

        {error && <p className="wlp-fade wlp-d3" style={{ color: "#C0392B", fontSize: 13, margin: "8px 0", whiteSpace: "pre-wrap" }}>{error}</p>}

        <button
          className="wlp-fade wlp-d3"
          onClick={handleSubmit}
          disabled={submitting || !parsed || parsed.valid.length === 0}
          style={{
            width: "100%",
            background: "#2B4CFF",
            color: "#fff",
            border: "none",
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: 14,
            padding: 15,
            borderRadius: 9,
            cursor: "pointer",
            opacity: submitting || !parsed || parsed.valid.length === 0 ? 0.6 : 1,
          }}
        >
          {submitting ? "Submitting..." : parsed ? `Review and submit ${parsed.valid.length} addresses` : "Submit"}
        </button>
      </div>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html, body { overflow-x: hidden; margin: 0; }
        .wlp-page { position: relative; background: #FAFAFB; min-height: 100vh; width: 100%; overflow-x: hidden; }
        .wlp-wrap { width: 100%; max-width: 520px; margin: 0 auto; padding: 40px 24px 60px; }
        .wlp-fade { opacity: 0; transform: translateY(14px); animation: wlp-fadeUp .7s ease forwards; }
        .wlp-d1 { animation-delay: .05s; } .wlp-d2 { animation-delay: .2s; } .wlp-d3 { animation-delay: .35s; }
        @keyframes wlp-fadeUp { to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

export default function UploadPage() {
  return (
    <Suspense fallback={null}>
      <UploadInner />
    </Suspense>
  );
}
