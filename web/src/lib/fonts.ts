import { Geist, IBM_Plex_Sans_Arabic, League_Spartan } from "next/font/google";

/**
 * UI face for the platform surfaces (landing, sign-in, admin). Tenant sites load their own fonts.
 * Not preloaded: the root not-found page uses it, which puts it in every route's tree, so a preload would
 * make each tenant site download platform fonts it never shows. The same goes for the Arabic face below.
 */
export const platformFont = Geist({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-platform", display: "swap", preload: false });

/** Display face for platform marketing headings: a geometric sans cut like the ON ROAD wordmark's letters. */
export const platformDisplayFont = League_Spartan({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display", display: "swap" });

/** Arabic face for the dashboard in Arabic; Geist keeps Latin text (see --font-platform-ar in globals.css). */
export const platformArabicFont = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--font-platform-ar", display: "swap", preload: false });
