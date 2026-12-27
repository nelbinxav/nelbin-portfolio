// A review sheet of the paper figure, drawn from components/nelbin/figure.ts:  npm run figure -- sheet.png
import sharp from "sharp";
import { drawSide, drawSit, jump, run, stand, walk, type Shape } from "../components/nelbin/figure.ts";
const out = process.argv[2];
if (!out) { console.log("Usage: npm run figure -- sheet.png"); process.exit(1); }
const svg = (s: Shape[]) => s.map((p) => `<path d="${p.d}" ${p.m ? `transform="matrix(${p.m.join(" ")})"` : ""} ${p.line ? `fill="none" stroke="${p.fill}" stroke-width="${p.line}" stroke-linecap="round"` : `fill="${p.fill}"`}/>`).join("");
const sheet = (body: string) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 540" width="2080" height="1080"><rect width="1040" height="540" fill="#dfb95f"/>${body}</svg>`)).png();
const cells = [
  drawSide(stand()).shapes, drawSit({ swing: [6, -8] }), ...[0, 0.125, 0.25, 0.375].map((t) => drawSide(run(t)).shapes),
  drawSide(jump(true)).shapes, drawSide({ ...jump(false), mood: "ouch" }).shapes, ...[0, 0.125, 0.25, 0.375].map((t) => drawSide(walk(t)).shapes),
];
await sheet(cells.map((c, i) => `<g transform="translate(${90 + (i % 6) * 170} ${240 + Math.floor(i / 6) * 260 - (i === 1 ? 60 : 0)})">${svg(c)}</g>`).join("")).toFile(out);
// the heads, close up
const heads = [drawSit({ swing: [0, 0] }), drawSide(stand()).shapes, drawSit({ swing: [0, 0], mood: "blink", look: 1 }), drawSide({ ...stand(), mood: "grin" }).shapes];
await sheet(heads.map((c, i) => `<g transform="translate(${130 + i * 260} ${i % 2 ? 1330 : 690}) scale(5.6)">${svg(c)}</g>`).join("")).toFile(out.replace(/\.png$/, "-heads.png"));
