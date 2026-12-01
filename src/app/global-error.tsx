"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f6f3ef", color: "#1c1917", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 32 * 16, margin: "0 auto", padding: 24 }}>
          <section style={{ background: "#fffcf8", borderRadius: 24, padding: 20, boxShadow: "0 8px 24px rgba(20,18,16,0.06)" }}>
            <h1 style={{ fontSize: 28, margin: "0 0 8px" }}>Something went wrong</h1>
            <p style={{ color: "#57534e" }}>{error.message || "Unknown error"}</p>
            <button
              type="button"
              style={{ minHeight: 48, marginTop: 16, border: 0, borderRadius: 16, background: "#c8102e", color: "#fff", fontWeight: 600, padding: "0 16px" }}
              onClick={() => {
                reset();
                window.location.reload();
              }}
            >
              Reload
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
