// Layers for the first screen, from public/photos/profile.jpg. Run after changing the photo:  npm run studio
//   public/photos/profile-1050.webp   the photo itself, whole
//   public/photos/person.webp   the person alone, whole frame, so light and paper can pass behind
//   public/photos/shade.webp    the backdrop divided out: white, with only stray hairs and soft shadows left. Multiplied over coloured paper.
import sharp from "sharp";
const SRC = "public/photos/profile.jpg";
const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, n = W * H;

// 1. the backdrop is a smooth grey: fit it from pixels that are surely backdrop (quadratic in x and y, per channel)
const terms = (x, y) => { const u = x / W - 0.5, v = y / H - 0.5; return [1, u, v, u * u, v * v, u * v, u * u * u, v * v * v, u * u * v, u * v * v]; };
const sat = (i) => Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
function fit(use) {
  const K = 10;
  return [0, 1, 2].map((c) => {
    const A = Array.from({ length: K }, () => new Float64Array(K + 1));
    for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) {
      if (!use(x, y)) continue;
      const t = terms(x, y), v = data[(y * W + x) * 3 + c];
      for (let i = 0; i < K; i++) { for (let j = 0; j < K; j++) A[i][j] += t[i] * t[j]; A[i][K] += t[i] * v; }
    }
    for (let i = 0; i < K; i++) {
      let p = i; for (let r = i + 1; r < K; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]];
      for (let r = 0; r < K; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let k = i; k <= K; k++) A[r][k] -= f * A[i][k]; }
    }
    return A.map((r, i) => r[K] / r[i]);
  });
}
const lum = (i) => 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
const model = fit((x, y) => { const i = (y * W + x) * 3; return lum(i) > 95 && sat(i) < 16 && (y < 760 || x < 60 || x > W - 40) && !(x > 300 && x < 760 && y > 130); });
const ratio = new Float32Array(n), diff = new Float32Array(n);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const p = y * W + x, i = p * 3, t = terms(x, y);
  const b = model.map((m) => m.reduce((s, k, j) => s + k * t[j], 0));
  ratio[p] = (data[i] / b[0] + data[i + 1] / b[1] + data[i + 2] / b[2]) / 3;
  diff[p] = Math.max(...b.map((v, c) => Math.abs(data[i + c] / v - ratio[p]))) * 2 + Math.abs(1 - ratio[p]);
}
// 2. backdrop = everything like the model that connects to the top edge
const bg = new Uint8Array(n), q = [];
const push = (p) => { if (!bg[p] && diff[p] < 0.2) { bg[p] = 1; q.push(p); } };
for (let x = 0; x < W; x++) push(x);
for (let y = 0; y < 900; y++) { push(y * W); push(y * W + W - 1); }
while (q.length) { const p = q.pop(), x = p % W; if (x) push(p - 1); if (x < W - 1) push(p + 1); if (p >= W) push(p - W); if (p < n - W) push(p + W); }
// gaps between loose strands are closed off from the edge: take neutral light grey around the hair directly
for (let y = 100; y < 460; y++) for (let x = 280; x < 780; x++) {
  const p = y * W + x;
  if ((x < 385 || y < 285) && ratio[p] > 0.5 && diff[p] - Math.abs(1 - ratio[p]) < 0.09) bg[p] = 1;
}
const mask = Buffer.alloc(n);
for (let p = 0; p < n; p++) mask[p] = bg[p] ? 0 : 255;
// drop stray specks, pull the edge in a little, soften it
const one = { raw: { width: W, height: H, channels: 1 } };
const clean = await sharp(mask, one).median(7).extractChannel(0).raw().toBuffer();
const soft = await sharp(clean, one).blur(2.2).extractChannel(0).raw().toBuffer();
const alpha = Buffer.alloc(n);
for (let p = 0; p < n; p++) alpha[p] = Math.max(0, Math.min(255, Math.round((soft[p] - 135) * (255 / 100))));
await sharp(data, { raw: { width: W, height: H, channels: 3 } }).joinChannel(alpha, one).webp({ quality: 88, alphaQuality: 95 }).toFile("public/photos/person.webp");
const shade = Buffer.alloc(n);
for (let p = 0; p < n; p++) shade[p] = Math.max(0, Math.min(255, Math.round((ratio[p] + 0.05) * 255)));
await sharp(shade, one).toColourspace("b-w").webp({ quality: 82 }).toFile("public/photos/shade.webp");
await sharp(SRC).webp({ quality: 88 }).toFile("public/photos/profile-1050.webp");
