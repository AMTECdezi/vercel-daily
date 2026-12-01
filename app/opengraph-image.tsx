import { ImageResponse } from "next/og";
import { getPublication } from "@/lib/api/publication";

export const alt = "Vercel Daily News";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const { publicationName, seo } = await getPublication();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#111111",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: "#ff5a5f", textTransform: "uppercase" }}>
          Daily news
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -3 }}>{publicationName}</div>
          <div style={{ fontSize: 34, color: "#bdbdbb", maxWidth: 1000 }}>{seo.defaultDescription}</div>
        </div>
      </div>
    ),
    size,
  );
}
