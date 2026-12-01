import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const dynamic = "force-static";

/** Home-screen icon for the platform (iOS "Add to Home Screen"): the favicon's nib tile at 180×180. */
export function GET() {
  const svg = readFileSync(join(process.cwd(), "public/logo-mark.svg"), "utf8");
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#6a2bd1" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={180} height={180} alt="" />
      </div>
    ),
    { width: 180, height: 180 },
  );
}
