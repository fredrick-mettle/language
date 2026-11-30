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
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#0a0b0f",
          color: "#f2efe6",
          fontFamily: "system-ui, sans-serif",
          padding: 24,
        }}
      >
        <main style={{ maxWidth: 520, textAlign: "center" }}>
          <h1 style={{ fontSize: 32, marginBottom: 12 }}>Lingua hit a snag.</h1>
          <p style={{ opacity: 0.7, lineHeight: 1.6 }}>
            Your progress is still stored on this device. Reload the page to
            continue.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 20,
              padding: "10px 18px",
              borderRadius: 999,
              border: 0,
              background: "#f2efe6",
              color: "#0a0b0f",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          <p style={{ marginTop: 16, fontSize: 11, opacity: 0.45 }}>
            {error.digest ? `Reference: ${error.digest}` : ""}
          </p>
        </main>
      </body>
    </html>
  );
}
