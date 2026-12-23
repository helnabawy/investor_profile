import { Phone } from "lucide-react";
import { SOCIALS, type SocialKey } from "@/lib/socials";

// lucide dropped brand marks, so the logos live here (24×24, filled).
const PATHS: Record<SocialKey, string> = {
  instagram: "M7 0h10a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7V7a7 7 0 0 1 7-7Zm0 2.2A4.8 4.8 0 0 0 2.2 7v10A4.8 4.8 0 0 0 7 21.8h10a4.8 4.8 0 0 0 4.8-4.8V7A4.8 4.8 0 0 0 17 2.2Zm5 3.6a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 0 1 0-12.4Zm0 2.2a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm6.4-3.9a1.45 1.45 0 1 1 0 2.9 1.45 1.45 0 0 1 0-2.9Z",
  tiktok: "M12.5 0h4.1c.2 1.6.8 3 1.9 4.1a6.6 6.6 0 0 0 4 1.9v4.1a10.5 10.5 0 0 1-5.9-1.9v8.4A7.4 7.4 0 1 1 9.2 9.2c.4 0 .7 0 1.1.1v4.2a3.3 3.3 0 1 0 2.2 3.1Z",
  youtube: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6Z",
  linkedin: "M20.4 20.5h-3.5v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.4ZM5.3 7.4a2.1 2.1 0 1 1 0-4.1 2.1 2.1 0 0 1 0 4.1ZM7.1 20.5H3.6V9h3.5ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0Z",
  facebook: "M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z",
};

const ICON =
  "flex h-11 w-11 items-center justify-center rounded-full text-[var(--lounge-muted)] transition hover:bg-white/10 hover:text-[var(--lounge-accent)]";

/** Round icons for the agent's phone and social pages; each one appears only when it is filled in. */
export function SocialLinks({ links, phone, callLabel }: { links?: Record<string, string>; phone?: string; callLabel: string }) {
  const shown = SOCIALS.filter(([key]) => /^https?:\/\//.test(links?.[key] ?? ""));
  if (!shown.length && !phone) return null;
  return (
    <ul className="mt-5 flex flex-wrap justify-center gap-1">
      {phone && (
        <li>
          <a href={`tel:${phone.replace(/\s/g, "")}`} aria-label={callLabel} title={callLabel} className={ICON}><Phone size={20} aria-hidden /></a>
        </li>
      )}
      {shown.map(([key, label]) => (
        <li key={key}>
          <a href={links![key]} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={ICON}>
            <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden><path d={PATHS[key]} /></svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
