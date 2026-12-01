import { ImageResponse } from "next/og";
import { Wordmark } from "@/components/brand/logo";

export const dynamic = "force-static";

/** The platform's share image (landing page links on WhatsApp, LinkedIn, X…). 1200×630. */
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(160deg, #1f1042 0%, #3a1689 60%, #7c44e8 140%)", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", color: "#ffffff" }}><Wordmark height={48} /></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 940 }}>Your property website with an AI concierge</div>
          <div style={{ fontSize: 32, color: "#ddd0f6", maxWidth: 900 }}>Show your projects, answer buyers 24/7 in English and Arabic, and turn every chat into a lead.</div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {["Live in minutes", "English & Arabic", "Leads to WhatsApp"].map((s) => (
            <div key={s} style={{ display: "flex", padding: "10px 20px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.3)", fontSize: 24, color: "#efe6fd" }}>{s}</div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
