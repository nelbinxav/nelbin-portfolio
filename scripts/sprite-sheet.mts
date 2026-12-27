/**
 * Export Nelbin's sprite frames (components/game/sprites.ts) as a transparent PNG sheet.
 *
 *   node scripts/sprite-sheet.mts                 -> public/game/nelbin-sprites.png (1×)
 *   node scripts/sprite-sheet.mts out.png 8       -> any path, scaled, for reviewing the art
 *
 * One row per animation (idle, run, jump, fall, land, collect, victory, hurt, gameover),
 * 24 × 32 cells. No dependencies: the PNG is encoded with node:zlib.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { deflateSync } from "node:zlib";
import { ANIMS, FRAME_H, FRAME_W, SHEET_COLS, SHEET_ROWS, paintGrid } from "../components/game/sprites.ts";

const out = process.argv[2] ?? path.join("public", "game", "nelbin-sprites.png");
const scale = Number(process.argv[3] ?? 1);
const W = SHEET_COLS * FRAME_W * scale;
const H = SHEET_ROWS.length * FRAME_H * scale;
const rgba = new Uint8Array(W * H * 4);

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
SHEET_ROWS.forEach((name, row) => {
  ANIMS[name].forEach((frame, col) => {
    paintGrid((x, y, color) => {
      const [r, g, b] = hex(color);
      for (let dy = 0; dy < scale; dy++)
        for (let dx = 0; dx < scale; dx++) {
          const px = (col * FRAME_W + x) * scale + dx;
          const py = (row * FRAME_H + y) * scale + dy;
          rgba.set([r, g, b, 255], (py * W + px) * 4);
        }
    }, frame);
  });
});

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf: Uint8Array) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Uint8Array) => {
  const body = Buffer.concat([Buffer.from(type, "ascii"), Buffer.from(data)]);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // RGBA
const raw = Buffer.alloc((W * 4 + 1) * H);
for (let y = 0; y < H; y++) Buffer.from(rgba.subarray(y * W * 4, (y + 1) * W * 4)).copy(raw, y * (W * 4 + 1) + 1);

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", new Uint8Array()),
]);
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, png);
console.log(`${out}  ${W}×${H}  (${SHEET_ROWS.join(", ")})`);
