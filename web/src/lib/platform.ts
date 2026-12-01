// How agents reach the OnRoad team: upgrades, sales questions, privacy requests.
// Set these in the deploy environment; both are optional, and links that need them hide without them.
//   NEXT_PUBLIC_SALES_WHATSAPP  international number, any format (e.g. +971 50 123 4567)
//   NEXT_PUBLIC_SALES_EMAIL     e.g. hello@onroaduae.com
import { whatsappLink } from "./format";

export const salesWhatsApp = process.env.NEXT_PUBLIC_SALES_WHATSAPP?.trim() || "";
export const salesEmail = process.env.NEXT_PUBLIC_SALES_EMAIL?.trim() || "";

/** A prefilled message to the OnRoad team: WhatsApp when set, else email, else null. */
export function contactSalesHref(message: string, subject = "OnRoad") {
  if (salesWhatsApp) return whatsappLink(salesWhatsApp, message);
  if (salesEmail) return `mailto:${salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  return null;
}
