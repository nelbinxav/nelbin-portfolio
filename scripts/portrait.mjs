// Builds the two portrait assets from public/photos/profile.jpg. Run after changing the photo:  npm run portrait
//   public/photos/cutout.webp       the photo with its plain studio background removed
//   public/photos/dots.webp         the dot portrait as a still, shown before and without JavaScript
//   content/portrait-dots.ts        exactly 5,000 dots, placed by weighted stippling (Lloyd relaxation)
// The background removal expects a plain, neutral grey backdrop, like the current photo.
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const SRC = "public/photos/profile.jpg";
const CROP = { left: 6, top: 100, width: 1038, height: 980 };
const N = 5000;
const { width: W, height: H } = CROP;

const { data } = await sharp(SRC).extract(CROP).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const lum = new Float32Array(W * H), sat = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) {
  const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
  lum[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  sat[i] = Math.max(r, g, b) - Math.min(r, g, b);
}

// --- background: flood in from the top and sides through neutral mid-grey pixels
const isBg = (i) => sat[i] < 26 && lum[i] > 92;
const bg = new Uint8Array(W * H);
const stack = [];
for (let x = 0; x < W; x++) stack.push(x);
for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
while (stack.length) {
  const i = stack.pop();
  if (bg[i] || !isBg(i)) continue;
  bg[i] = 1;
  const x = i % W;
  if (x > 0) stack.push(i - 1);
  if (x < W - 1) stack.push(i + 1);
  if (i >= W) stack.push(i - W);
  if (i < W * (H - 1)) stack.push(i + W);
}
// gaps between loose strands of hair are closed off from the flood, so take neutral grey there directly
for (let i = 0; i < W * 300; i++) if (sat[i] < 22 && lum[i] > 84) bg[i] = 1;
const hard = Buffer.from(bg.map((v) => (v ? 0 : 255)));
// pull the edge in slightly so no grey rim is left, then soften it
const alpha = await sharp(hard, { raw: { width: W, height: H, channels: 1 } }).blur(1.6).linear(1.9, -150).toColourspace("b-w").raw().toBuffer();
await sharp(data, { raw: { width: W, height: H, channels: 3 } }).joinChannel(alpha, { raw: { width: W, height: H, channels: 1 } }).webp({ quality: 84 }).toFile("public/photos/cutout.webp");

// --- density: darker means more dots; the face gets extra so it stays readable, the jumper gets less
const S = 1, w = W / S, h = H / S;
const dens = new Float32Array(w * h);
const face = { x: 519, y: 415, rx: 165, ry: 215 };
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const i = y * S * W + x * S;
  if (alpha[i] < 128) continue;
  const l = lum[i] / 255;
    const d = ((x * S - face.x) / face.rx) ** 2 + ((y * S - face.y) / face.ry) ** 2;
  const inFace = d < 1;
  const dark = Math.pow(1 - Math.min(1, l * 1.3), 1.35);
  const focus = inFace ? 1.5 : Math.max(0.26, 0.55 - (d - 1) * 0.06);
  dens[y * w + x] = (0.05 + dark) * focus;
}

// --- seeded start, then Lloyd relaxation with a bucket grid
let seed = 7;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const max = dens.reduce((a, b) => Math.max(a, b), 0);
const px = new Float32Array(N), py = new Float32Array(N);
for (let n = 0; n < N; ) {
  const x = rnd() * w, y = rnd() * h;
  if (rnd() * max < dens[(y | 0) * w + (x | 0)]) { px[n] = x; py[n++] = y; }
}
const C = 14, gw = Math.ceil(w / C), gh = Math.ceil(h / C);
for (let it = 0; it < 160; it++) {
  const cells = Array.from({ length: gw * gh }, () => []);
  for (let n = 0; n < N; n++) cells[((py[n] / C) | 0) * gw + ((px[n] / C) | 0)].push(n);
  const sx = new Float64Array(N), sy = new Float64Array(N), sw = new Float64Array(N);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = dens[y * w + x];
    if (!d) continue;
    const cx = (x / C) | 0, cy = (y / C) | 0;
    let best = -1, bd = Infinity;
    for (let r = 0; r < 12; r++) {
      for (let gy = Math.max(0, cy - r); gy <= Math.min(gh - 1, cy + r); gy++) for (let gx = Math.max(0, cx - r); gx <= Math.min(gw - 1, cx + r); gx++) {
        if (Math.max(Math.abs(gx - cx), Math.abs(gy - cy)) !== r) continue;
        for (const n of cells[gy * gw + gx]) { const q = (px[n] - x) ** 2 + (py[n] - y) ** 2; if (q < bd) { bd = q; best = n; } }
      }
      if (best >= 0 && Math.sqrt(bd) <= r * C) break;
    }
    if (best >= 0) { sx[best] += x * d; sy[best] += y * d; sw[best] += d; }
  }
  for (let n = 0; n < N; n++) if (sw[n]) { px[n] = Math.min(w - 1, sx[n] / sw[n]); py[n] = Math.min(h - 1, sy[n] / sw[n]); }
}

// --- size from how dark the spot is
const dots = [];
for (let n = 0; n < N; n++) {
  const l = lum[((py[n] * S) | 0) * W + ((px[n] * S) | 0)] / 255;
  const r = 1.5 + 3.3 * Math.pow(1 - Math.min(1, l * 1.35), 1.15);
  dots.push([px[n] * S, py[n] * S, r]);
}
// keep neighbours from merging, so dark areas still read as dots
const near = dots.map(([x, y], i) => Math.sqrt(dots.reduce((m, [a, b], j) => (i === j ? m : Math.min(m, (a - x) ** 2 + (b - y) ** 2)), Infinity)));
dots.forEach((d, i) => { d[2] = Math.max(1.3, Math.min(d[2], near[i] * 0.54)); });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${dots.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#141414"/>`).join("")}</svg>`;
await sharp(Buffer.from(svg)).webp({ quality: 80, alphaQuality: 80 }).toFile("public/photos/dots.webp");

// packed: 5 base-36 characters a dot (x, y: two each, radius: one)
const b36 = (v, len) => Math.round(v).toString(36).padStart(len, "0");
const packed = dots.map(([x, y, r]) => b36(x, 2) + b36(y, 2) + b36((r - 1) * 9, 1)).join("");
writeFileSync("content/portrait-dots.ts", `/** Generated by scripts/portrait.mjs. ${N} dots: x (2), y (2) and size (1), in base 36. */\nexport const portrait = { width: ${W}, height: ${H}, count: ${N}, packed: "${packed}" } as const;\n`);
console.log("dots", N, "packed", packed.length);
