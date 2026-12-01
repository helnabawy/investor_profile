"use client";
import { useEffect } from "react";
import { useSitePathname, useSiteT } from "@/components/site/link";
import { apiUrl } from "@/lib/api-base";

// The page last counted, so a re-run of the effect (React dev mode, a re-render) never counts it twice.
let lastView = "";

function send(data: Record<string, string>) {
  try {
    const body = JSON.stringify(data);
    const url = apiUrl("/api/track");
    if (!navigator.sendBeacon?.(url, new Blob([body], { type: "application/json" }))) {
      fetch(url, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    }
  } catch {}
}

/**
 * Counts page views and WhatsApp taps for the agent's dashboard. No cookies and nothing stored in the
 * browser; visitors who send Do Not Track or Global Privacy Control are not counted.
 */
export function SiteAnalytics() {
  const path = useSitePathname();
  const { locale } = useSiteT();
  const off = typeof navigator !== "undefined" && (navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
  useEffect(() => {
    if (off || !path || lastView === `${locale}:${path}`) return;
    lastView = `${locale}:${path}`;
    send({ kind: "view", path, ref: document.referrer, locale });
  }, [path, locale, off]);
  useEffect(() => {
    if (off) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (a && /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(a.getAttribute("href") ?? "")) send({ kind: "whatsapp", path: path ?? "/", locale });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [path, locale, off]);
  return null;
}
