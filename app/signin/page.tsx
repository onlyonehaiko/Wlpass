"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function SignInInner() {
  const params = useSearchParams();
  const xHandle = params.get("x_handle");
  const xError = params.get("x_error");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [collections, setCollections] = useState<{ id: string; name: string }[] | null>(null);

  useEffect(() => {
    if (!xHandle) return;
    setLoading(true);
    (async () => {
      try {
        const res = await fetch(`/api/creator-lookup?handle=${encodeURIComponent(xHandle)}`);
        const text = await res.text();
        let data: any;
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error(`Server returned ${res.status}: ${text.slice(0, 300)}`);
        }
        if (!res.ok) throw new Error(data.error || "Something went wrong.");

        if (data.collections.length === 1) {
          window.location.href = `/dashboard?collection=${data.collections[0].id}`;
        } else {
          setCollections(data.collections);
        }
      } catch (e: any) {
        setError(e.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    })();
  }, [xHandle]);

  return (
    <div className="wlp-page">
      <div className="wlp-wrap">
        <h1 className="wlp-fade wlp-d1" style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, marginBottom: 8, textAlign: "center" }}>
          Sign in as a creator
        </h1>
        <p className="wlp-fade wlp-d1" style={{ fontSize: 14, color: "#6B6B72", textAlign: "center", margin: "0 0 26px" }}>
          Connect the X account you used when you set up your collection.
        </p>

        {!xHandle && (
          <a
            className="wlp-fade wlp-d2"
            href="/api/auth/x/start?return_to=/signin"
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", background: "#0B0B0C", color: "#fff", borderRadius: 999, padding: "15px", fontSize: 14, fontWeight: 700, textDecoration: "none", boxSizing: "border-box" }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><path d="M18.9 2H22l-7.6 8.7L23 22h-7.1l-5.5-7.2L4 22H1l8.1-9.3L1 2h7.3l5 6.6L18.9 2zm-1.2 18h1.9L7.3 3.9H5.3L17.7 20z"/></svg>
            Connect X
          </a>
        )}

        {loading && <p className="wlp-fade" style={{ fontSize: 13, color: "#6B6B72", textAlign: "center", marginTop: 16 }}>Looking up...</p>}
        {error && <p style={{ color: "#C0392B", fontSize: 13, margin: "16px 0 0", textAlign: "center" }}>{error}</p>}
        {xError && <p style={{ color: "#C0392B", fontSize: 13, margin: "16px 0 0", textAlign: "center" }}>Couldn't verify your X account, try again.</p>}

        {collections && (
          <div style={{ marginTop: 20 }}>
            <p className="wlp-fade wlp-d3" style={{ fontSize: 13, color: "#6B6B72", marginBottom: 10 }}>
              You have {collections.length} collections, pick one:
            </p>
            {collections.map((c, i) => (
              <a
                key={c.id}
                href={`/dashboard?collection=${c.id}`}
                className="wlp-fade"
                style={{ animationDelay: `${0.35 + i * 0.1}s`, display: "block", padding: "14px 16px", border: "1px solid #E7E7EA", borderRadius: 9, marginBottom: 8, fontSize: 14, fontWeight: 600, color: "#0B0B0C", textDecoration: "none" }}
              >
                {c.name}
              </a>
            ))}
          </div>
        )}
      </div>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html, body { overflow-x: hidden; margin: 0; }
        .wlp-page { position: relative; background: #FAFAFB; min-height: 100vh; width: 100%; overflow-x: hidden; display: flex; align-items: center; justify-content: center; padding: 32px 20px; }
        .wlp-wrap { width: 100%; max-width: 420px; }
        .wlp-fade { opacity: 0; transform: translateY(14px); animation: wlp-fadeUp .7s ease forwards; }
        .wlp-d1 { animation-delay: .05s; } .wlp-d2 { animation-delay: .2s; } .wlp-d3 { animation-delay: .35s; }
        @keyframes wlp-fadeUp { to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInInner />
    </Suspense>
  );
}
