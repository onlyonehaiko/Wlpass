"use client";
import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

const tokens = {
  ink: "#0B0B0C",
  sub: "#6B6B72",
  line: "#E7E7EA",
  accent: "#2B4CFF",
  surface: "#F7F7F8",
  good: "#1A8A4C",
  warn: "#B5790C",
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
      issues.push(`Line ${idx + 1}, "${addr.slice(0, 14)}" — doesn't look like a valid XRPL address`);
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
  const collectionId = params.get("collection") || "";

  const [fileName, setFileName] = useState("");
  const [raw, setRaw] = useState("");
  const [parsed, setParsed] = useState<{ valid: string[]; issues: string[]; total: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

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
      setError("Missing collection — go back and set up your collection first.");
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
      setDone(true);
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center" }}>
        <div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 23 }}>Addresses received</h1>
          <p style={{ color: tokens.sub, fontSize: 14 }}>
            {parsed?.valid.length} addresses saved. We'll be in touch once your pass is ready.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", maxWidth: 520, margin: "0 auto", padding: "40px 24px 60px" }}>
      <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 23, marginBottom: 8 }}>Upload your address list</h1>
      <p style={{ fontSize: 14, color: tokens.sub, margin: "0 0 26px" }}>
        Paste or upload the wallets you selected, in a plain CSV or text file.
      </p>

      <label
        style={{
          display: "block",
          border: "1px dashed #C7CCDD",
          background: tokens.surface,
          borderRadius: 12,
          padding: "34px 20px",
          textAlign: "center",
          marginBottom: 22,
          cursor: "pointer",
        }}
      >
        <input type="file" accept=".csv,.txt" onChange={handleFile} style={{ display: "none" }} />
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{fileName || "Tap to choose a file"}</div>
        <div style={{ fontSize: 12, color: tokens.sub }}>
          {parsed ? `${parsed.total} lines found` : "CSV or TXT, one address per line"}
        </div>
      </label>

      <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 7 }}>Or paste addresses directly</label>
      <textarea
        value={raw}
        onChange={(e) => handlePaste(e.target.value)}
        placeholder={"rN4a...8X\nrPQ8f...2kLm"}
        style={{
          width: "100%",
          minHeight: 120,
          background: tokens.surface,
          border: `1px solid ${tokens.line}`,
          borderRadius: 9,
          padding: "13px 14px",
          fontSize: 13,
          fontFamily: "monospace",
          boxSizing: "border-box",
          marginBottom: 18,
        }}
      />

      {parsed && (
        <>
          <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
            <div style={{ flex: 1, borderRadius: 9, padding: "12px 14px", fontSize: 13, fontWeight: 600, background: "rgba(26,138,76,0.08)", color: tokens.good }}>
              {parsed.valid.length} valid
            </div>
            {parsed.issues.length > 0 && (
              <div style={{ flex: 1, borderRadius: 9, padding: "12px 14px", fontSize: 13, fontWeight: 600, background: "rgba(181,121,12,0.08)", color: tokens.warn }}>
                {parsed.issues.length} need a fix
              </div>
            )}
          </div>

          {parsed.issues.length > 0 && (
            <div style={{ background: tokens.surface, border: `1px solid ${tokens.line}`, borderRadius: 9, padding: 14, fontFamily: "monospace", fontSize: 12, color: tokens.sub, lineHeight: 1.9, marginBottom: 26 }}>
              {parsed.issues.slice(0, 10).map((issue, i) => (
                <div key={i}>{issue}</div>
              ))}
              {parsed.issues.length > 10 && <div>+ {parsed.issues.length - 10} more</div>}
            </div>
          )}
        </>
      )}

      {error && <p style={{ color: "#C0392B", fontSize: 13, margin: "8px 0", whiteSpace: "pre-wrap" }}>{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={submitting || !parsed || parsed.valid.length === 0}
        style={{
          width: "100%",
          background: tokens.accent,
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
  );
}

export default function UploadPage() {
  return (
    <Suspense fallback={null}>
      <UploadInner />
    </Suspense>
  );
}
