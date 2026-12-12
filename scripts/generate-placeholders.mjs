// Generates clearly-labelled SVG placeholder images for every configured photo slot.
// Usage: node scripts/generate-placeholders.mjs
// Replace the generated files with real photos (JPG/WEBP) and update src/config/wedding.ts.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");

const tints = [
  ["#f6e3dc", "#ead2c2", "#d99c9c"],
  ["#eef0e2", "#dfe2c9", "#8e9a6b"],
  ["#fbf0dc", "#f1dfbd", "#c8ad73"],
  ["#f8e6e9", "#efd0d6", "#c98b97"],
  ["#f3ece0", "#e6dac3", "#b69a62"],
];

function leaf(x, y, r, len, fill) {
  const l = len;
  return `<path transform="translate(${x} ${y}) rotate(${r})" d="M0,0 C${l * 0.3},${-l * 0.3} ${l * 0.75},${-l * 0.26} ${l},0 C${l * 0.75},${l * 0.24} ${l * 0.3},${l * 0.28} 0,0Z" fill="${fill}" opacity="0.55"/>`;
}

function svg({ w, h, title, hint, tint, kind }) {
  const [a, b, c] = tint;
  const cx = w / 2;
  const cy = h / 2;
  const s = Math.min(w, h);
  const icon =
    kind === "venue"
      ? `<g transform="translate(${cx} ${cy - s * 0.08}) scale(${s / 420})" fill="none" stroke="${c}" stroke-width="3">
          <path d="M-90,40 L-90,-20 Q-90,-70 0,-100 Q90,-70 90,-20 L90,40Z"/><path d="M-60,40 L-60,-10 Q-60,-40 0,-60 Q60,-40 60,-10 L60,40"/>
          <path d="M-120,40 H120"/><circle cx="0" cy="-118" r="8"/></g>`
      : kind === "person"
        ? `<g transform="translate(${cx} ${cy - s * 0.06}) scale(${s / 420})" fill="none" stroke="${c}" stroke-width="3">
            <circle cx="0" cy="-40" r="38"/><path d="M-70,70 C-70,10 70,10 70,70"/></g>`
        : `<g transform="translate(${cx} ${cy - s * 0.06}) scale(${s / 420})" fill="none" stroke="${c}" stroke-width="3">
            <circle cx="-30" cy="-40" r="30"/><circle cx="34" cy="-34" r="28"/>
            <path d="M-90,60 C-90,10 30,10 30,60"/><path d="M-20,60 C-10,16 100,16 100,60"/>
            <path d="M2,-86 C-6,-98 8,-104 12,-94 C16,-104 30,-98 22,-86 L12,-76Z" fill="${c}" opacity=".6"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="bg" cx="40%" cy="35%" r="85%"><stop offset="0%" stop-color="#fffdf7"/><stop offset="55%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/></radialGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="${s * 0.04}"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <circle cx="${w * 0.15}" cy="${h * 0.12}" r="${s * 0.28}" fill="${c}" opacity="0.16" filter="url(#soft)"/>
  <circle cx="${w * 0.9}" cy="${h * 0.92}" r="${s * 0.32}" fill="${c}" opacity="0.14" filter="url(#soft)"/>
  ${leaf(w * 0.06, h * 0.9, -40, s * 0.22, "#8e9a6b")}${leaf(w * 0.08, h * 0.93, -75, s * 0.18, "#62694d")}
  ${leaf(w * 0.94, h * 0.1, 140, s * 0.22, "#8e9a6b")}${leaf(w * 0.92, h * 0.07, 105, s * 0.18, "#62694d")}
  <rect x="${s * 0.05}" y="${s * 0.05}" width="${w - s * 0.1}" height="${h - s * 0.1}" fill="none" stroke="#b69a62" stroke-opacity="0.55" stroke-width="2"/>
  ${icon}
  <text x="${cx}" y="${cy + s * 0.2}" text-anchor="middle" font-family="Georgia, 'Cormorant Garamond', serif" font-size="${s * 0.075}" fill="#514537">${title}</text>
  <text x="${cx}" y="${cy + s * 0.28}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${s * 0.034}" letter-spacing="2" fill="#7a6a58">PHOTO PLACEHOLDER</text>
  <text x="${cx}" y="${cy + s * 0.33}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${s * 0.028}" fill="#7a6a58">${hint}</text>
</svg>`;
}

const files = [
  { path: "couple/hero.svg", w: 1200, h: 1500, title: "Couple Portrait", kind: "couple" },
  { path: "couple/bride.svg", w: 800, h: 1000, title: "The Bride", kind: "person" },
  { path: "couple/groom.svg", w: 800, h: 1000, title: "The Groom", kind: "person" },
  { path: "venue/venue.svg", w: 1200, h: 800, title: "Wedding Venue", kind: "venue" },
  { path: "gallery/photo-01.svg", w: 800, h: 1100, title: "Pre-wedding Photo 1", kind: "couple" },
  { path: "gallery/photo-02.svg", w: 1200, h: 800, title: "Pre-wedding Photo 2", kind: "couple" },
  { path: "gallery/photo-03.svg", w: 800, h: 1000, title: "Pre-wedding Photo 3", kind: "couple" },
  { path: "gallery/photo-04.svg", w: 1000, h: 1000, title: "Pre-wedding Photo 4", kind: "couple" },
  { path: "gallery/photo-05.svg", w: 800, h: 1200, title: "Pre-wedding Photo 5", kind: "couple" },
  { path: "gallery/photo-06.svg", w: 1200, h: 900, title: "Pre-wedding Photo 6", kind: "couple" },
  { path: "gallery/photo-07.svg", w: 900, h: 1200, title: "Pre-wedding Photo 7", kind: "couple" },
  { path: "gallery/photo-08.svg", w: 1100, h: 800, title: "Pre-wedding Photo 8", kind: "couple" },
];

files.forEach((f, i) => {
  const out = join(root, f.path);
  mkdirSync(dirname(out), { recursive: true });
  const hint = `Replace /public/images/${f.path.replace(".svg", ".jpg")}`;
  writeFileSync(out, svg({ ...f, hint, tint: tints[i % tints.length] }));
  console.log("wrote", out);
});
