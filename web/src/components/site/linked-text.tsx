import { Fragment } from "react";

const URL_PART = /(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]،؛])/g;

/** The text as one web link when it is nothing but a link, else undefined. */
export function soleUrl(text: string) {
  const t = text.trim();
  return t.match(URL_PART)?.[0] === t ? t : undefined;
}

/** Free text an agent typed (e.g. the office address), with any web links in it made clickable. */
export function LinkedText({ text }: { text: string }) {
  // split() on a capturing pattern puts the links at the odd positions.
  return text.split(URL_PART).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noreferrer" className="underline underline-offset-2 [overflow-wrap:anywhere]"><bdi dir="ltr">{part}</bdi></a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
