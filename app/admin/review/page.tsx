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
  status: string;
  created_at: string;
  pass_image_url: string | null;
};

function ReviewInner() {
  const params = useSearchParams();
  const collectionId = params.get("collection") || "";

  const [secret, setSecret] = useState("");
  const [authed, setAuthed] = useState(false);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [addressPreview, setAddressPreview] = useState<string[]>([]);
  const [addressCount, setAddressCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [finalizing, setFinalizing] = useState(false);
  const [done, setDone] = useState(false);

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
      setAddressPreview(data.addressPreview);
      setAddressCount(data.addressCount);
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

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function handleFinalize() {
    setError("");
    if (!file) {
      setError("Choose a pass image first.");
      return;
    }
    setFinalizing(true);
    try {
      const formData = new FormData();
      formData.append("collectionId", collectionId);
      formData.append("passImage", file);

      const res = await fetch("/api/admin/finalize", {
        method: "POST",
        headers: { "x-admin-secret": secret },
        body: formData,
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
      setFinalizing(false);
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
    <div style={{ width: "100%", maxWidth: 1040, margin: "0 auto", padding: "28px 20px 48px" }}>
      <div style={{ fontSize: 12, color: "#9A9AA0", marginBottom: 6 }}>Admin, queue, {collection?.collection_name || "..."}</div>
      <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 21, marginBottom: 24 }}>Review submission</h1>

      {loading && <p style={{ fontSize: 14, color: tokens.sub }}>Loading...</p>}
      {error && <p style={{ color: "#C0392B", fontSize: 13, marginBottom: 16 }}>{error}</p>}

      {collection && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
          <div style={{ border: `1px solid ${tokens.line}`, borderRadius: 12, padding: 22 }}>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, marginBottom: 18 }}>{collection.collection_name}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 12, color: tokens.sub, marginBottom: 4 }}>Addresses</div>
                <div style={{ fontSize: 19, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: tokens.accent }}>{addressCount}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: tokens.sub, marginBottom: 4 }}>Submitted</div>
                <div style={{ fontSize: 19, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>{timeAgo(collection.created_at)}</div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: tokens.sub, marginBottom: 8 }}>Address list preview</div>
            <div style={{ background: tokens.surface, border: `1px solid ${tokens.line}`, borderRadius: 9, padding: 14, fontFamily: "monospace", fontSize: 12, color: tokens.sub, lineHeight: 2 }}>
              {addressPreview.map((a, i) => (
                <div key={i}>{a}</div>
              ))}
            </div>
          </div>

          <div style={{ border: `1px solid ${tokens.line}`, borderRadius: 12, padding: 22, display: "flex", flexDirection: "column" }}>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, marginBottom: 18 }}>Pass artwork</h2>

            {done ? (
              <p style={{ fontSize: 14, color: tokens.sub }}>Finalized — this collection is ready to send.</p>
            ) : (
              <>
                <label
                  style={{
                    flex: 1,
                    border: "1px dashed #C7CCDD",
                    background: tokens.surface,
                    borderRadius: 9,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    minHeight: 170,
                    marginBottom: 18,
                    cursor: "pointer",
                    overflow: "hidden",
                  }}
                >
                  <input type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
                  {preview ? (
                    <img src={preview} alt="Pass artwork preview" style={{ maxWidth: "100%", maxHeight: 160, objectFit: "contain" }} />
                  ) : (
                    <span style={{ fontSize: 13, color: tokens.sub }}>Drop the final pass image</span>
                  )}
                </label>
                <button
                  onClick={handleFinalize}
                  disabled={finalizing || !file}
                  style={{
                    background: tokens.accent,
                    color: "#fff",
                    border: "none",
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 700,
                    fontSize: 14,
                    padding: 15,
                    borderRadius: 9,
                    cursor: "pointer",
                    textAlign: "center",
                    opacity: finalizing || !file ? 0.6 : 1,
                  }}
                >
                  {finalizing ? "Finalizing..." : "Finalize and unlock send"}
                </button>
              </>
            )}
          </div>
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
