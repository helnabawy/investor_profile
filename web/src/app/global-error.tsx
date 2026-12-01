"use client";
// Last resort: the root layout itself failed, so this page brings its own <html> and plain styles.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "system-ui, sans-serif", background: "#f6f5f1", color: "#0f1728" }}>
        <main style={{ maxWidth: 420, padding: 24 }}>
          <h1 style={{ fontSize: 28, margin: "0 0 8px" }}>Something went wrong</h1>
          <p style={{ margin: "0 0 20px", color: "#566074" }}>This page didn&apos;t load. Try again in a moment.</p>
          <button onClick={reset} style={{ font: "inherit", fontWeight: 600, padding: "10px 18px", borderRadius: 8, border: 0, background: "#1e46b8", color: "#fff", cursor: "pointer" }}>Try again</button>
        </main>
      </body>
    </html>
  );
}
