// Synthesises an original, royalty-free ambient loop (tanpura-style drone + soft
// santoor-like bells in raag Yaman flavour) so the music toggle works out of the box.
// Usage: node scripts/generate-music.mjs  →  public/music/wedding-theme.wav
// Replace it with your own licensed song and update `music.src` in src/config/wedding.ts.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "music", "wedding-theme.wav");
const SR = 22050;
const SECONDS = 38.4; // 16 tanpura cycles of 2.4s → seamless loop
const N = Math.round(SR * SECONDS);
const buf = new Float32Array(N);

const SA = 146.83; // D3
const ratio = { S: 1, R: 9 / 8, G: 5 / 4, M: 45 / 32, P: 3 / 2, D: 5 / 3, N: 15 / 8 };

// Adds a sound starting at time t; wraps around the end so the loop is seamless.
function add(t, dur, fn) {
  const start = Math.round(t * SR);
  const len = Math.round(dur * SR);
  for (let i = 0; i < len; i++) buf[(start + i) % N] += fn(i / SR);
}

function tanpura(t, f, gain) {
  const partials = [1, 0.55, 0.38, 0.3, 0.2, 0.14, 0.1, 0.07];
  add(t, 4.2, (x) => {
    const env = Math.min(1, x / 0.01) * Math.exp(-x * 0.9);
    let s = 0;
    partials.forEach((a, k) => {
      const shimmer = 1 + 0.002 * Math.sin(2 * Math.PI * 0.7 * x + k); // jawari-like buzz
      s += a * Math.sin(2 * Math.PI * f * (k + 1) * shimmer * x);
    });
    return s * env * gain;
  });
}

function bell(t, f, gain) {
  add(t, 3.0, (x) => {
    const env = Math.min(1, x / 0.004) * Math.exp(-x * 2.2);
    return (
      gain *
      env *
      (Math.sin(2 * Math.PI * f * x) + 0.35 * Math.sin(2 * Math.PI * f * 2.0 * x) * Math.exp(-x * 4) + 0.18 * Math.sin(2 * Math.PI * f * 3.01 * x) * Math.exp(-x * 6))
    );
  });
}

// Drone: P - S' - S' - S (2.4s cycle)
for (let c = 0; c < 16; c++) {
  const t0 = c * 2.4;
  tanpura(t0, SA * ratio.P / 2, 0.05);
  tanpura(t0 + 0.6, SA, 0.045);
  tanpura(t0 + 1.2, SA, 0.045);
  tanpura(t0 + 1.8, SA / 2, 0.055);
}

// Melody (Yaman colours: N R G M D N S'), beat = 0.6s
const melody = [
  ["N", -1, 0], ["R", 0, 1], ["G", 0, 2], ["M", 0, 3.5], ["G", 0, 4.5], ["R", 0, 6],
  ["S", 0, 8], ["G", 0, 10], ["P", 0, 11], ["D", 0, 12.5], ["P", 0, 13.5], ["M", 0, 14.5], ["G", 0, 16],
  ["R", 0, 18], ["G", 0, 19], ["M", 0, 20], ["D", 0, 21], ["N", 0, 22], ["S", 1, 24],
  ["N", 0, 26], ["D", 0, 27], ["P", 0, 28], ["M", 0, 29.5], ["G", 0, 30.5], ["R", 0, 32], ["S", 0, 34],
  ["N", -1, 40], ["R", 0, 41], ["G", 0, 42], ["P", 0, 44], ["G", 0, 46], ["R", 0, 47], ["S", 0, 48],
  ["G", 0, 52], ["M", 0, 53], ["D", 0, 54], ["N", 0, 55], ["D", 0, 56.5], ["P", 0, 58], ["G", 0, 60],
];
for (const [note, octave, beat] of melody) {
  const f = SA * 2 * ratio[note] * 2 ** octave;
  bell(beat * 0.6, f, 0.12);
  bell(beat * 0.6 + 0.012, f * 1.003, 0.04); // light chorus
}

// Simple feedback reverb
const delays = [0.113, 0.157, 0.211, 0.271].map((d) => Math.round(d * SR));
const wet = new Float32Array(N);
for (let pass = 0; pass < 2; pass++) {
  for (let i = 0; i < N; i++) {
    let s = 0;
    for (const d of delays) s += (buf[(i - d + N) % N] + wet[(i - d + N) % N] * 0.5) * 0.18;
    wet[i] = s;
  }
}

let peak = 0;
for (let i = 0; i < N; i++) {
  buf[i] = buf[i] + wet[i] * 0.6;
  peak = Math.max(peak, Math.abs(buf[i]));
}
const norm = 0.85 / peak;

const data = Buffer.alloc(N * 2);
for (let i = 0; i < N; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i] * norm)) * 32767), i * 2);
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + data.length, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(data.length, 40);

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.concat([header, data]));
console.log(`wrote ${out} (${((44 + data.length) / 1024 / 1024).toFixed(2)} MB)`);
