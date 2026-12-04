"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

const tokens = {
  ink: "#0B0B0C",
  sub: "#6B6B72",
  line: "#E7E7EA",
  accent: "#2B4CFF",
  surface: "#F7F7F8",
  good: "#1A8A4C",
};

type Row = {
  id: string;
  collectionName: string;
  status: string;
  createdAt: string;
  addressCount: number;
};

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function tagStyle(status: string) {
  if (status === "ready") return { background: "rgba(43,76,255,0.08)", color: tokens.accent };
  if (status === "sent") return { background: "rgba(26,138,76,0.08)", color: tokens.good };
  return { background: tokens.surface, color: tokens.sub };
}

export default function AdminQueuePage() {
  const [secret, setSecret] = useState("");
  const [authed, setAuthed] = useState(false);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("wlpass_admin_secret") : null;
    if (stored) {
      setSecret(stored);
      setAuthed(true);
    }
  }, []);

  useEffect(() => {
    if (authed) loadQueue(secret);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed]);

  async function loadQueue(key: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/queue", {
        headers: { "x-admin-secret": key },
      });
      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }
      if (!res.ok) throw new Error(`[${res.status}] ${data.error || "Unknown error"}`);
      setRows(data.rows);
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
      if (String(e.message).includes("401")) {
        localStorage.removeItem("wlpass_admin_secret");
        setAuthed(false);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleLogin() {
    if (!secret.trim()) return;
    localStorage.setItem("wlpass_admin_secret", secret.trim());
    setAuthed(true);
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete "${name}" and all its addresses? This can't be undone.`)) {
      return;
    }
    setDeletingId(id);
    setError("");
    try {
      const res = await fetch("/api/admin/delete-collection", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-secret": secret },
        body: JSON.stringify({ collectionId: id }),
      });
      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }
      if (!res.ok) throw new Error(`[${res.status}] ${data.error || "Unknown error"}`);
      setRows((prev) => (prev ? prev.filter((r) => r.id !== id) : prev));
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setDeletingId(null);
    }
  }

  if (!authed) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ width: "100%", maxWidth: 360 }}>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 21, marginBottom: 16 }}>Admin</h1>
          <input
            type="password"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="Admin passcode"
            style={{ width: "100%", background: tokens.surface, border: `1px solid ${tokens.line}`, borderRadius: 9, padding: "13px 14px", fontSize: 14, marginBottom: 12, boxSizing: "border-box" }}
          />
          <button
            onClick={handleLogin}
            style={{ width: "100%", background: tokens.accent, color: "#fff", border: "none", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, padding: 15, borderRadius: 9, cursor: "pointer" }}
          >
            Enter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", maxWidth: 760, margin: "0 auto", padding: "28px 20px 48px" }}>
      <div style={{ fontSize: 12, color: "#9A9AA0", marginBottom: 6 }}>Admin</div>
      <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 21, marginBottom: 22 }}>Submissions</h1>

      {loading && <p style={{ fontSize: 14, color: tokens.sub }}>Loading...</p>}
      {error && <p style={{ color: "#C0392B", fontSize: 13, marginBottom: 16 }}>{error}</p>}
      {rows && rows.length === 0 && <p style={{ fontSize: 14, color: tokens.sub }}>No submissions yet.</p>}

      {rows &&
        rows.map((row) => (
          <div
            key={row.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "16px 14px",
              border: `1px solid ${tokens.line}`,
              borderRadius: 10,
              marginBottom: 10,
              flexWrap: "wrap",
            }}
          >
            <Link
              href={`/admin/review?collection=${row.id}`}
              style={{ display: "flex", alignItems: "center", gap: 14, flex: 1, minWidth: 0, textDecoration: "none", color: tokens.ink, flexWrap: "wrap" }}
            >
              <div style={{ fontSize: 14, fontWeight: 600, flex: 1, minWidth: 120 }}>{row.collectionName}</div>
              <div style={{ fontSize: 12, color: tokens.sub, display: "flex", gap: 14, flexWrap: "wrap" }}>
                {row.addressCount} addresses · {timeAgo(row.createdAt)}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 999, whiteSpace: "nowrap", ...tagStyle(row.status) }}>
                {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
              </div>
            </Link>
            <button
              onClick={() => handleDelete(row.id, row.collectionName)}
              disabled={deletingId === row.id}
              style={{
                background: "none",
                border: `1px solid ${tokens.line}`,
                borderRadius: 8,
                color: "#C0392B",
                fontSize: 12,
                fontWeight: 600,
                padding: "8px 12px",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              {deletingId === row.id ? "..." : "Delete"}
            </button>
          </div>
        ))}
    </div>
  );
}
