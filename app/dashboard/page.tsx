"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

const tokens = {
  ink: "#0B0B0C",
  sub: "#6B6B72",
  line: "#E7E7EA",
  accent: "#2B4CFF",
  surface: "#F7F7F8",
};

type Data = {
  collectionName: string;
  status: string;
  passImageUrl: string | null;
  addressCount: number;
  addresses: string[];
};

function statusCopy(status: string) {
  if (status === "ready") return { badge: "Ready to send", sub: "Your pass is approved and ready to go out." };
  if (status === "sent") return { badge: "Sent", sub: "Passes have already been sent to every address." };
  return { badge: "In review", sub: "We're reviewing your submission, check back soon." };
}

function DashboardInner() {
  const params = useSearchParams();
  const collectionId = params.get("collection") || "";

  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddresses, setShowAddresses] = useState(false);
  const [sendMsg, setSendMsg] = useState("");
  const [sending, setSending] = useState(false);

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

  async function handleSend() {
    setSendMsg("");
    setSending(true);
    try {
      const res = await fetch("/api/send-passes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collectionId }),
      });
      const text = await res.text();
      let json: any;
      try {
        json = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }
      if (!res.ok) throw new Error(json.error || "Unknown error");
      setSendMsg(`Sent ${json.sent} pass offers (${json.failed} failed). Recipients need to accept the offer in their wallet to claim it.`);
      setData((prev) => (prev ? { ...prev, status: "sent" } : prev));
    } catch (e: any) {
      setSendMsg(`Error: ${e.message || "Something went wrong."}`);
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ fontSize: 14, color: tokens.sub }}>Loading...</p>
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

  const copy = statusCopy(data.status);

  return (
    <div style={{ width: "100%", maxWidth: 460, margin: "0 auto", padding: "40px 24px 60px", textAlign: "center" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: tokens.accent, background: "rgba(43,76,255,0.08)", padding: "6px 14px", borderRadius: 999, marginBottom: 22 }}>
        {copy.badge}
      </div>

      <div style={{ width: 96, height: 96, borderRadius: "50%", margin: "0 auto 20px", background: tokens.surface, border: `1px solid ${tokens.line}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {data.passImageUrl ? (
          <img src={data.passImageUrl} alt="Pass artwork" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <svg width="54" height="54" viewBox="0 0 48 48" fill="none">
            <rect x="4" y="10" width="40" height="28" rx="5" stroke={tokens.accent} strokeWidth={2.4} />
            <circle cx="24" cy="24" r="6" stroke={tokens.accent} strokeWidth={2.4} />
            <path d="M4 18h6M38 18h6M4 30h6M38 30h6" stroke={tokens.accent} strokeWidth={2.4} />
          </svg>
        )}
      </div>

      <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, marginBottom: 6 }}>{data.collectionName}</h1>
      <p style={{ fontSize: 13, color: tokens.sub, margin: "0 0 28px" }}>{copy.sub}</p>

      <div style={{ display: "flex", gap: 12, marginBottom: 28 }}>
        <div style={{ flex: 1, border: `1px solid ${tokens.line}`, borderRadius: 10, padding: 16 }}>
          <div style={{ fontSize: 11, color: tokens.sub, marginBottom: 5 }}>Addresses</div>
          <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>{data.addressCount}</div>
        </div>
        <div style={{ flex: 1, border: `1px solid ${tokens.line}`, borderRadius: 10, padding: 16 }}>
          <div style={{ fontSize: 11, color: tokens.sub, marginBottom: 5 }}>Design</div>
          <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: data.passImageUrl ? tokens.accent : tokens.sub }}>
            {data.passImageUrl ? "Final" : "Pending"}
          </div>
        </div>
      </div>

      <button
        onClick={handleSend}
        disabled={data.status !== "ready" || sending}
        style={{
          width: "100%",
          background: data.status === "ready" ? tokens.accent : tokens.surface,
          color: data.status === "ready" ? "#fff" : tokens.sub,
          border: "none",
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 700,
          fontSize: 15,
          padding: 16,
          borderRadius: 10,
          cursor: data.status === "ready" ? "pointer" : "not-allowed",
        }}
      >
        {sending ? "Sending..." : data.status === "sent" ? "Already sent" : "Send passes"}
      </button>

      {sendMsg && <p style={{ fontSize: 12, color: tokens.sub, marginTop: 12 }}>{sendMsg}</p>}

      <span
        onClick={() => setShowAddresses((v) => !v)}
        style={{ display: "block", marginTop: 16, fontSize: 13, color: tokens.sub, cursor: "pointer" }}
      >
        {showAddresses ? "Hide address list" : "View address list"}
      </span>

      {showAddresses && (
        <div style={{ marginTop: 14, background: tokens.surface, border: `1px solid ${tokens.line}`, borderRadius: 9, padding: 14, fontFamily: "monospace", fontSize: 12, color: tokens.sub, lineHeight: 1.9, textAlign: "left", maxHeight: 220, overflowY: "auto" }}>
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
