"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

const tokens = {
  ink: "#0B0B0C",
  sub: "#6B6B72",
  line: "#E7E7EA",
  accent: "#2B4CFF",
  surface: "#F7F7F8",
};

function PendingInner() {
  const params = useSearchParams();
  const collectionId = params.get("collection") || "";

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function handleNotify() {
    setError("");
    if (!email.trim()) {
      setError("Enter an email first, or skip this step.");
      return;
    }
    if (!collectionId) {
      setError("Missing collection reference.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/set-notify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collectionId, email: email.trim() }),
      });
      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }
      if (!res.ok) throw new Error(`[${res.status}] ${data.error || "Unknown error"}`);
      setSaved(true);
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 20px" }}>
      <div style={{ width: "100%", maxWidth: 420, textAlign: "center" }}>
        <div style={{ width: 72, height: 72, margin: "0 auto 24px", position: "relative" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: `conic-gradient(${tokens.accent} 0deg, #D8DEFF 160deg, ${tokens.accent} 360deg)`,
              animation: "wlpass-spin 2.2s linear infinite",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 4,
              borderRadius: "50%",
              background: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              color: tokens.accent,
              animation: "wlpass-pulse 1.6s ease-in-out infinite",
            }}
          >
            ⏱
          </div>
        </div>

        <div style={{ display: "inline-block", fontSize: 12, color: tokens.accent, background: "rgba(43,76,255,0.08)", padding: "5px 12px", borderRadius: 999, marginBottom: 18 }}>
          Submitted
        </div>
        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 26, marginBottom: 12 }}>
          Your WL pass is being crafted
        </h1>
        <p style={{ fontSize: 14, lineHeight: 1.6, color: tokens.sub, margin: "0 0 28px" }}>
          We review every submission by hand before it goes out, usually ready within a day.
        </p>

        {saved ? (
          <p style={{ fontSize: 13, color: tokens.sub }}>We'll email you when it's ready.</p>
        ) : (
          <>
            <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                style={{ flex: 1, height: 48, background: tokens.surface, border: `1px solid ${tokens.line}`, borderRadius: 9, padding: "0 14px", fontSize: 14, color: tokens.ink }}
              />
              <button
                onClick={handleNotify}
                disabled={submitting}
                style={{ background: tokens.accent, color: "#fff", border: "none", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: "0 20px", borderRadius: 9, cursor: "pointer" }}
              >
                {submitting ? "Saving..." : "Notify me"}
              </button>
            </div>
            {error && <p style={{ color: "#C0392B", fontSize: 13, margin: "8px 0" }}>{error}</p>}
            <p style={{ fontSize: 12, color: "#9A9AA0", margin: 0 }}>Optional, skip it and check your dashboard anytime.</p>
          </>
        )}
      </div>

      <style>{`
        @keyframes wlpass-spin { to { transform: rotate(360deg); } }
        @keyframes wlpass-pulse { 0%, 100% { opacity: 0.55; transform: scale(0.92); } 50% { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
}

export default function PendingPage() {
  return (
    <Suspense fallback={null}>
      <PendingInner />
    </Suspense>
  );
}
