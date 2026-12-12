import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { wedding } from "@/config/wedding";
import { formatLongDate } from "@/lib/date-utils";

export const alt = `${wedding.bride.firstName} & ${wedding.groom.firstName} — Wedding Invitation`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "src", "assets", "fonts");
// Read once at module scope so the image is generated at build time.
const [serif, script, sans] = await Promise.all([
  readFile(join(fontDir, "CormorantGaramond-SemiBold.ttf")),
  readFile(join(fontDir, "GreatVibes-Regular.ttf")),
  readFile(join(fontDir, "Lato-Bold.ttf")),
]);

export default async function OpengraphImage() {
  const city = wedding.venue.city.split(",")[0];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 35%, #fffdf7 0%, #f8f3e9 55%, #efe1c8 100%)",
          fontFamily: "Cormorant",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 28, left: 28, right: 28, bottom: 28,
            border: "2px solid rgba(182,154,98,0.7)",
            borderRadius: 24,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 40, left: 40, right: 40, bottom: 40,
            border: "1px solid rgba(182,154,98,0.45)",
            borderRadius: 18,
            display: "flex",
          }}
        />
        {[
          { top: -60, left: -60 },
          { top: -60, right: -60 },
          { bottom: -60, left: -60 },
          { bottom: -60, right: -60 },
        ].map((pos, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 240,
              height: 240,
              borderRadius: 999,
              background: i % 2 ? "radial-gradient(circle, rgba(185,196,150,0.7) 0%, rgba(185,196,150,0) 70%)" : "radial-gradient(circle, rgba(226,160,156,0.65) 0%, rgba(226,160,156,0) 70%)",
              display: "flex",
              ...pos,
            }}
          />
        ))}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ fontFamily: "Lato", fontSize: 22, letterSpacing: 8, color: "#8f7543", textTransform: "uppercase", display: "flex" }}>
            {wedding.intro.blessing}
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 18, fontFamily: "GreatVibes", fontSize: 128, color: "#342a22", lineHeight: 1.1 }}>
            <span>{wedding.bride.firstName}</span>
            <span style={{ color: "#b69a62", margin: "0 28px", fontSize: 100 }}>&amp;</span>
            <span>{wedding.groom.firstName}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
            <div style={{ width: 120, height: 1, background: "#b69a62", display: "flex" }} />
            <div style={{ width: 12, height: 12, margin: "0 16px", transform: "rotate(45deg)", border: "1.5px solid #b69a62", display: "flex" }} />
            <div style={{ width: 120, height: 1, background: "#b69a62", display: "flex" }} />
          </div>
          <div style={{ marginTop: 22, fontSize: 44, color: "#342a22", display: "flex" }}>{formatLongDate(wedding.weddingDate)}</div>
          <div style={{ marginTop: 6, fontSize: 32, color: "#7a6a58", display: "flex" }}>
            {city} · {wedding.hashtag}
          </div>
          <div
            style={{
              marginTop: 30,
              padding: "12px 30px",
              borderRadius: 999,
              background: "#62694d",
              color: "#fffdf7",
              fontFamily: "Lato",
              fontSize: 22,
              letterSpacing: 2,
              display: "flex",
            }}
          >
            You are invited — open the invitation
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Cormorant", data: serif, weight: 600, style: "normal" },
        { name: "GreatVibes", data: script, weight: 400, style: "normal" },
        { name: "Lato", data: sans, weight: 700, style: "normal" },
      ],
    },
  );
}
