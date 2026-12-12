"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

const tokens = {
  ink: "#0B0B0C",
  sub: "#6B6B72",
  line: "#E7E7EA",
  accent: "#2B4CFF",
  surface: "#F7F7F8",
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

type Collection = {
  id: string;
  collection_name: string;
  socials: string | null;
  description: string | null;
  creator_wallet: string;
  created_at: string;
  approved: boolean;
};

function ReviewInner() {
  const params = useSearchParams();
  const router = useRouter();
  const collectionId = params.get("collection") || "";

  const [secret, setSecret] = useState("");
  const [authed, setAuthed] = useState(false);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [addresses, setAddresses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [togglingApproval, setTogglingApproval] = useState(false);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("wlpass_admin_secret") : null;
    if (stored) {
      setSecret(stored);
      setAuthed(true);
    }
  }, []);

  useEffect(() => {
    if (authed && collectionId) load(secret);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed]);

  async function load(key: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/review?collection=${collectionId}`, {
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
      setCollection(data.collection);
      setAddresses(data.addresses);
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleLogin() {
    if (!secret.trim()) return;
    localStorage.setItem("wlpass_admin_secret", secret.trim());
    setAuthed(true);
  }

  async function handleToggleApproval() {
    if (!collection) return;
    setTogglingApproval(true);
    setError("");
    try {
      const res = await fetch("/api/admin/toggle-approval", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-secret": secret },
        body: JSON.stringify({ collectionId, approved: !collection.approved }),
      });
      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }
      if (!res.ok) throw new Error(`[${res.status}] ${data.error || "Unknown error"}`);
      setCollection((prev) => (prev ? { ...prev, approved: !prev.approved } : prev));
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setTogglingApproval(false);
    }
  }

  async function handleDelete() {
    if (!collection) return;
    if (!window.confirm(`Delete "${collection.collection_name}" and all its addresses? This can't be undone.`)) {
      return;
    }
    setDeleting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/delete-collection", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-secret": secret },
        body: JSON.stringify({ collectionId }),
      });
      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
      }
      if (!res.ok) throw new Error(`[${res.status}] ${data.error || "Unknown error"}`);
      router.push("/admin");
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setDeleting(false);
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
    <div style={{ width: "100%", maxWidth: 640, margin: "0 auto", padding: "28px 20px 48px" }}>
      <div style={{ fontSize: 12, color: "#9A9AA0", marginBottom: 6 }}>Admin, collections, {collection?.collection_name || "..."}</div>
      <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 21, marginBottom: 24 }}>Collection details</h1>

      {loading && <p style={{ fontSize: 14, color: tokens.sub }}>Loading...</p>}
      {error && <p style={{ color: "#C0392B", fontSize: 13, marginBottom: 16 }}>{error}</p>}

      {collection && (
        <div style={{ border: `1px solid ${tokens.line}`, borderRadius: 12, padding: 22, marginBottom: 20 }}>
          <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 17, marginBottom: 6 }}>{collection.collection_name}</h2>
          {collection.description && <p style={{ fontSize: 13, color: tokens.sub, marginBottom: 14 }}>{collection.description}</p>}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: tokens.sub, marginBottom: 4 }}>Addresses</div>
              <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: tokens.accent }}>{addresses.length}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: tokens.sub, marginBottom: 4 }}>Submitted</div>
              <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>{timeAgo(collection.created_at)}</div>
            </div>
          </div>

          <div style={{ fontSize: 12, color: tokens.sub, marginBottom: 4 }}>X account</div>
          <div style={{ fontSize: 13, marginBottom: 14 }}>{collection.socials ? collection.socials.replace("https://x.com/", "@") : "—"}</div>

          <div style={{ fontSize: 12, color: tokens.sub, marginBottom: 4 }}>Creator wallet</div>
          <div style={{ fontSize: 12, fontFamily: "monospace", color: tokens.sub, marginBottom: 18, wordBreak: "break-all" }}>{collection.creator_wallet}</div>

          <div style={{ fontSize: 12, color: tokens.sub, marginBottom: 8 }}>Address list</div>
          <div style={{ background: tokens.surface, border: `1px solid ${tokens.line}`, borderRadius: 9, padding: 14, fontFamily: "monospace", fontSize: 12, color: tokens.sub, lineHeight: 1.9, maxHeight: 240, overflowY: "auto", marginBottom: 20 }}>
            {addresses.map((a, i) => (
              <div key={i}>{a}</div>
            ))}
          </div>

          <button
            onClick={handleToggleApproval}
            disabled={togglingApproval}
            style={{
              width: "100%",
              background: collection.approved ? tokens.surface : tokens.accent,
              color: collection.approved ? tokens.ink : "#fff",
              border: collection.approved ? `1px solid ${tokens.line}` : "none",
              fontWeight: 700,
              fontSize: 14,
              padding: 13,
              borderRadius: 9,
              cursor: "pointer",
              marginBottom: 12,
            }}
          >
            {togglingApproval ? "..." : collection.approved ? "Remove from public directory" : "List in public directory"}
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{ width: "100%", background: "none", border: "1px solid #E7B9B4", color: "#C0392B", fontWeight: 600, fontSize: 14, padding: 13, borderRadius: 9, cursor: "pointer" }}
          >
            {deleting ? "Deleting..." : "Delete this collection"}
          </button>
        </div>
      )}
    </div>
  );
}

export default function ReviewPage() {
  return (
    <Suspense fallback={null}>
      <ReviewInner />
    </Suspense>
  );
}
