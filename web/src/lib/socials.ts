/** The social links an agent can add in Settings and that the Lounge home page shows. */
export const SOCIALS = [
  ["instagram", "Instagram"],
  ["tiktok", "TikTok"],
  ["youtube", "YouTube"],
  ["linkedin", "LinkedIn"],
  ["facebook", "Facebook"],
] as const;

export type SocialKey = (typeof SOCIALS)[number][0];

/** "youtube.com/@name" → "https://youtube.com/@name". Empty stays empty; anything that is not a web address is null. */
export function socialUrl(input: string): string | null {
  const value = input.trim();
  if (!value) return "";
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}
