import type { ThemeId } from "./levels";
import { drawText } from "./font";

/**
 * Parallax environments, generated once per theme into offscreen canvases.
 * Every layer is a seamless 512px tile drawn with hard-edged rectangles only (16-bit look:
 * banded skies with dithered seams, no gradients, no anti-aliasing).
 */
export const VW = 384;
export const VH = 216;
export const GROUND = 184;
const TILE = 512;

export interface Layer { canvas: HTMLCanvasElement; factor: number; y?: number }
export interface Theme {
  id: ThemeId;
  sky: HTMLCanvasElement;
  layers: Layer[];
  ground: (ctx: CanvasRenderingContext2D, offset: number) => void;
  /** Colours for the pit walls and the edge of the ground. */
  pit: string;
  edge: string;
  /** Text colour that reads on this sky. */
  ink: string;
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

/** Horizontal colour bands with a one-row checker dither between them. */
function bands(ctx: CanvasRenderingContext2D, colors: string[], top: number, bottom: number, w = VW) {
  const n = colors.length;
  // Bands get taller toward the horizon.
  const weights = colors.map((_, i) => 1 + i * 0.35);
  const total = weights.reduce((a, b) => a + b, 0);
  let y = top;
  colors.forEach((col, i) => {
    const h = Math.round(((bottom - top) * weights[i]) / total);
    ctx.fillStyle = col;
    ctx.fillRect(0, y, w, i === n - 1 ? bottom - y : h);
    if (i > 0) {
      ctx.fillStyle = colors[i - 1];
      for (let x = 0; x < w; x += 2) ctx.fillRect(x + ((y / 1) % 2), y, 1, 1);
      for (let x = 0; x < w; x += 4) ctx.fillRect(x, y + 1, 1, 1);
    }
    y += h;
  });
}

function stripedSun(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, cut: string) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(r * r - y * y));
    ctx.fillRect(cx - half, cy + y, half * 2, 1);
  }
  ctx.fillStyle = cut;
  for (let i = 0; i < 5; i++) ctx.fillRect(cx - r, cy + 4 + i * 4, r * 2, 1 + Math.floor(i / 2));
}

/** Draw something at x and again at x ± TILE, so tiles wrap seamlessly. */
function wrap(x: number, w: number, draw: (x: number) => void) {
  draw(x);
  if (x + w > TILE) draw(x - TILE);
  if (x < 0) draw(x + TILE);
}

function windowsGrid(ctx: CanvasRenderingContext2D, r: () => number, x: number, y: number, w: number, h: number, lit: string[], dark: string, density = 0.45) {
  for (let wy = y + 4; wy < y + h - 4; wy += 6)
    for (let wx = x + 3; wx < x + w - 3; wx += 5) {
      ctx.fillStyle = r() < density ? lit[Math.floor(r() * lit.length)] : dark;
      ctx.fillRect(wx, wy, 2, 3);
    }
}

/* ------------------------------------------------------------------ CITY -- */
function city(): Theme {
  const [sky, s] = canvas(VW, VH);
  bands(s, ["#3b2740", "#5a3350", "#874055", "#b8525a", "#df6d4f", "#f08e4f", "#f6b35e", "#f9d07e"], 0, GROUND);
  stripedSun(s, 280, 120, 26, "#ffe3a8", "#f6b35e");

  const r = rng(11);
  const [far, f] = canvas(TILE, VH);
  for (let x = 0; x < TILE; x += 18 + Math.floor(r() * 10)) {
    const w = 16 + Math.floor(r() * 16), h = 22 + Math.floor(r() * 40);
    wrap(x, w, (xx) => { f.fillStyle = "#8a4a5c"; f.fillRect(xx, 150 - h, w, h + 40); });
  }
  const [mid, m] = canvas(TILE, VH);
  let bx = 0;
  while (bx < TILE) {
    const w = 26 + Math.floor(r() * 30), h = 46 + Math.floor(r() * 70), col = r() < 0.5 ? "#2a2530" : "#342a3a";
    const x0 = bx;
    wrap(x0, w, (xx) => {
      m.fillStyle = col;
      m.fillRect(xx, GROUND - h, w, h);
      m.fillStyle = "#1f1b24";
      m.fillRect(xx, GROUND - h, 2, h);
      windowsGrid(m, r, xx, GROUND - h, w, h, ["#ffcf8a", "#ffb35c", "#ff8a4c"], "#1f1b24", 0.35);
      if (r() < 0.4) { m.fillStyle = col; m.fillRect(xx + Math.floor(w / 2), GROUND - h - 8, 1, 8); m.fillStyle = "#ff5b1f"; m.fillRect(xx + Math.floor(w / 2), GROUND - h - 9, 1, 1); }
    });
    bx += w + Math.floor(r() * 6);
  }
  // One billboard: the world's theme in plain words.
  m.fillStyle = "#151513"; m.fillRect(300, 70, 70, 26); m.fillStyle = "#ff5b1f"; m.fillRect(302, 72, 66, 22);
  drawText(m, "PIPELINE", 335, 76, "#151513", { align: "center" });
  drawText(m, "→ BOOKED", 335, 84, "#f3f0e8", { align: "center" });
  m.fillStyle = "#151513"; m.fillRect(320, 96, 2, 20); m.fillRect(348, 96, 2, 20);

  const [near, n] = canvas(TILE, VH);
  for (let x = 10; x < TILE; x += 70 + Math.floor(r() * 50)) {
    if (r() < 0.5) {
      // street tree
      n.fillStyle = "#3a2a22"; n.fillRect(x + 6, GROUND - 16, 3, 16);
      n.fillStyle = "#1f3f36"; n.fillRect(x, GROUND - 30, 15, 14); n.fillRect(x + 2, GROUND - 34, 11, 4);
      n.fillStyle = "#2f5d50"; n.fillRect(x + 2, GROUND - 30, 10, 9); n.fillRect(x + 4, GROUND - 33, 7, 3);
      n.fillStyle = "#4b7f6b"; n.fillRect(x + 4, GROUND - 29, 4, 3);
    } else {
      // street lamp
      n.fillStyle = "#151513"; n.fillRect(x + 4, GROUND - 40, 2, 40); n.fillRect(x + 4, GROUND - 40, 7, 2);
      n.fillStyle = "#ffd99a"; n.fillRect(x + 9, GROUND - 38, 3, 2);
    }
  }
  return {
    id: "city", sky, pit: "#141216", edge: "#e2ddd0", ink: "#f3f0e8",
    layers: [{ canvas: far, factor: 0.12 }, { canvas: mid, factor: 0.35 }, { canvas: near, factor: 0.7 }],
    ground: (ctx, off) => {
      ctx.fillStyle = "#e2ddd0"; ctx.fillRect(0, GROUND, VW, 2);
      ctx.fillStyle = "#b9b2a2"; ctx.fillRect(0, GROUND + 2, VW, 5);
      ctx.fillStyle = "#8f887a";
      for (let x = -(off % 24); x < VW; x += 24) ctx.fillRect(x, GROUND + 2, 1, 5);
      ctx.fillStyle = "#2b2a2e"; ctx.fillRect(0, GROUND + 7, VW, VH - GROUND - 7);
      ctx.fillStyle = "#e2ddd0";
      for (let x = -(off % 40); x < VW; x += 40) ctx.fillRect(x, GROUND + 19, 18, 2);
    },
  };
}

/* ---------------------------------------------------------------- OFFICE -- */
function office(): Theme {
  const [sky, s] = canvas(VW, VH);
  bands(s, ["#6b3a52", "#a1505c", "#d86c55", "#ef8d55", "#f7b866", "#fbd88a"], 0, GROUND);
  stripedSun(s, 120, 110, 30, "#fff0c4", "#f7b866");
  const r = rng(23);
  // Skyline outside the windows.
  const [outside, o] = canvas(TILE, VH);
  for (let x = 0; x < TILE; x += 14 + Math.floor(r() * 12)) {
    const w = 14 + Math.floor(r() * 18), h = 20 + Math.floor(r() * 50);
    wrap(x, w, (xx) => { o.fillStyle = "#7d4257"; o.fillRect(xx, 150 - h, w, h + 40); windowsGrid(o, r, xx, 150 - h, w, h, ["#ffd99a"], "#7d4257", 0.15); });
  }
  // The back wall with window cut-outs.
  const [wall, w] = canvas(TILE, VH);
  w.fillStyle = "#3d322c"; w.fillRect(0, 0, TILE, VH);
  for (let x = 8; x < TILE; x += 128) {
    w.clearRect(x, 18, 112, 118);
    w.fillStyle = "#231c18";
    w.fillRect(x - 3, 15, 118, 3); w.fillRect(x - 3, 136, 118, 4); w.fillRect(x - 3, 15, 3, 125); w.fillRect(x + 112, 15, 3, 125);
    w.fillRect(x + 55, 18, 2, 118); w.fillRect(x, 76, 112, 2);
  }
  w.fillStyle = "#2b231f"; w.fillRect(0, 0, TILE, 10);
  w.fillStyle = "#fff3d6";
  for (let x = 30; x < TILE; x += 64) w.fillRect(x, 10, 20, 2);
  w.fillStyle = "#4a3d35"; w.fillRect(0, 140, TILE, 44);
  w.fillStyle = "#2b231f"; w.fillRect(0, 140, TILE, 2);
  // Whiteboard: a webinar schedule, in the world's own words.
  w.fillStyle = "#151513"; w.fillRect(392, 146, 90, 30); w.fillStyle = "#f3f0e8"; w.fillRect(394, 148, 86, 26);
  drawText(w, "WEBINAR THU", 437, 151, "#151513", { align: "center" });
  drawText(w, "REG→REMIND→ATTEND", 437, 159, "#2f5d50", { align: "center" });
  drawText(w, "→NURTURE", 437, 166, "#b8400f", { align: "center" });

  const [desks, d] = canvas(TILE, VH);
  for (let x = 6; x < TILE; x += 96 + Math.floor(r() * 30)) {
    d.fillStyle = "#6b4a35"; d.fillRect(x, GROUND - 22, 52, 4);
    d.fillStyle = "#4a3225"; d.fillRect(x + 2, GROUND - 18, 3, 18); d.fillRect(x + 47, GROUND - 18, 3, 18);
    // monitor showing a tiny funnel chart
    d.fillStyle = "#151513"; d.fillRect(x + 14, GROUND - 42, 24, 17); d.fillRect(x + 24, GROUND - 25, 4, 3);
    d.fillStyle = "#1d3b33"; d.fillRect(x + 16, GROUND - 40, 20, 13);
    d.fillStyle = "#6fa98f"; d.fillRect(x + 18, GROUND - 38, 16, 2); d.fillRect(x + 20, GROUND - 35, 12, 2); d.fillRect(x + 22, GROUND - 32, 8, 2);
    d.fillStyle = "#ff5b1f"; d.fillRect(x + 24, GROUND - 29, 4, 1);
    // plant
    if (r() < 0.6) {
      d.fillStyle = "#8a4a2c"; d.fillRect(x + 42, GROUND - 28, 6, 6);
      d.fillStyle = "#2f5d50"; d.fillRect(x + 40, GROUND - 36, 10, 8); d.fillStyle = "#4b7f6b"; d.fillRect(x + 43, GROUND - 38, 4, 4);
    }
  }
  return {
    id: "office", sky, pit: "#16110e", edge: "#2b211c", ink: "#f3f0e8",
    layers: [{ canvas: outside, factor: 0.08 }, { canvas: wall, factor: 0.3 }, { canvas: desks, factor: 0.6 }],
    ground: (ctx, off) => {
      ctx.fillStyle = "#2b211c"; ctx.fillRect(0, GROUND, VW, 2);
      ctx.fillStyle = "#6b4a35"; ctx.fillRect(0, GROUND + 2, VW, VH - GROUND);
      ctx.fillStyle = "#5a3d2c";
      for (let y = GROUND + 8; y < VH; y += 7) ctx.fillRect(0, y, VW, 1);
      for (let x = -(off % 32); x < VW; x += 32) { ctx.fillRect(x, GROUND + 2, 1, 6); ctx.fillRect(x + 16, GROUND + 9, 1, 6); ctx.fillRect(x + 8, GROUND + 16, 1, 6); }
      ctx.fillStyle = "#7d5a42"; ctx.fillRect(0, GROUND + 2, VW, 1);
    },
  };
}

/* ------------------------------------------------------------------ DATA -- */
function data(): Theme {
  const [sky, s] = canvas(VW, VH);
  bands(s, ["#0e1716", "#132220", "#182c29", "#1f3a34", "#2f5d50", "#3f725f"], 0, GROUND);
  s.fillStyle = "#24443c";
  for (let y = 8; y < 120; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < VW; x += 12) s.fillRect(x, y, 1, 1);
  const r = rng(37);
  const [far, f] = canvas(TILE, VH);
  for (let x = 0; x < TILE; x += 22 + Math.floor(r() * 10)) {
    const w = 18 + Math.floor(r() * 8), h = 60 + Math.floor(r() * 60);
    wrap(x, w, (xx) => {
      f.fillStyle = "#132220"; f.fillRect(xx, 160 - h, w, h + 30);
      for (let y = 160 - h + 6; y < 156; y += 5) { f.fillStyle = r() < 0.3 ? "#6fa98f" : r() < 0.1 ? "#ff5b1f" : "#1b2e2b"; f.fillRect(xx + 3, y, 1, 1); }
    });
  }
  const [mid, m] = canvas(TILE, VH);
  for (let x = 4; x < TILE; x += 44) {
    m.fillStyle = "#1a2a27"; m.fillRect(x, 70, 38, GROUND - 70);
    m.fillStyle = "#101b19"; m.fillRect(x, 70, 38, 3); m.fillRect(x, 70, 2, GROUND - 70); m.fillRect(x + 36, 70, 2, GROUND - 70);
    for (let y = 78; y < GROUND - 8; y += 8) {
      m.fillStyle = "#24393a"; m.fillRect(x + 4, y, 30, 5);
      m.fillStyle = "#101b19"; m.fillRect(x + 4, y + 5, 30, 1);
      m.fillStyle = r() < 0.5 ? "#6fa98f" : "#2f5d50"; m.fillRect(x + 30, y + 2, 2, 1);
      if (r() < 0.12) { m.fillStyle = "#ff5b1f"; m.fillRect(x + 27, y + 2, 1, 1); }
    }
  }
  // Cable runs between the racks.
  m.fillStyle = "#ff5b1f";
  for (let x = 0; x < TILE; x++) m.fillRect(x, 64 + Math.round(Math.sin((x / TILE) * Math.PI * 8) * 3), 1, 1);
  m.fillStyle = "#6fa98f";
  for (let x = 0; x < TILE; x++) m.fillRect(x, 60 + Math.round(Math.cos((x / TILE) * Math.PI * 6) * 2), 1, 1);
  const [near, n] = canvas(TILE, VH);
  n.fillStyle = "#0f1a18"; n.fillRect(0, 34, TILE, 6);
  n.fillStyle = "#2a3d39"; n.fillRect(0, 35, TILE, 2);
  for (let x = 20; x < TILE; x += 64) { n.fillStyle = "#0f1a18"; n.fillRect(x, 40, 3, 10); n.fillRect(x + 1, 0, 2, 34); }
  return {
    id: "data", sky, pit: "#060b0a", edge: "#6fa98f", ink: "#f3f0e8",
    layers: [{ canvas: far, factor: 0.12 }, { canvas: mid, factor: 0.4 }, { canvas: near, factor: 0.8 }],
    ground: (ctx, off) => {
      ctx.fillStyle = "#6fa98f"; ctx.fillRect(0, GROUND, VW, 1);
      ctx.fillStyle = "#26302d"; ctx.fillRect(0, GROUND + 1, VW, VH - GROUND);
      ctx.fillStyle = "#33413d";
      for (let x = -(off % 8); x < VW; x += 8) ctx.fillRect(x, GROUND + 3, 1, VH - GROUND);
      for (let y = GROUND + 6; y < VH; y += 6) ctx.fillRect(0, y, VW, 1);
      // a data stream racing along the floor
      ctx.fillStyle = "#a9e4c4";
      for (let x = -((off * 1.6) % 48); x < VW; x += 48) ctx.fillRect(x, GROUND + 1, 6, 1);
    },
  };
}

/* ----------------------------------------------------------------- INFRA -- */
function infra(): Theme {
  const [sky, s] = canvas(VW, VH);
  bands(s, ["#0e0f14", "#15151d", "#1d1b28", "#2a2132", "#3f2531", "#6b2f2a", "#a4442a"], 0, GROUND);
  const r = rng(53);
  s.fillStyle = "#f3f0e8";
  for (let i = 0; i < 60; i++) s.fillRect(Math.floor(r() * VW), Math.floor(r() * 90), 1, 1);
  // a crescent moon
  for (let y = -6; y <= 6; y++) {
    const half = Math.round(Math.sqrt(36 - y * y));
    s.fillStyle = "#e2ddd0"; s.fillRect(60 - half, 40 + y, half * 2, 1);
    const cut = Math.round(Math.sqrt(Math.max(0, 30 - (y + 1) * (y + 1))));
    if (cut) { s.fillStyle = "#1d1b28"; s.fillRect(63 - cut, 40 + y, cut * 2, 1); }
  }
  const [far, f] = canvas(TILE, VH);
  // Literal clouds (cloud infrastructure, drawn as clouds) and pylons.
  for (let x = 0; x < TILE; x += 128) {
    const cy = 44 + Math.floor(r() * 30);
    wrap(x, 70, (xx) => {
      f.fillStyle = "#26232f"; f.fillRect(xx + 10, cy, 50, 10); f.fillRect(xx + 18, cy - 6, 30, 6); f.fillRect(xx + 26, cy - 10, 14, 4);
      f.fillStyle = "#312c3b"; f.fillRect(xx + 20, cy - 5, 12, 2);
    });
  }
  for (let x = 40; x < TILE; x += 128) {
    f.fillStyle = "#24212c";
    f.fillRect(x, 96, 2, 60); f.fillRect(x + 14, 96, 2, 60); f.fillRect(x - 6, 100, 28, 2); f.fillRect(x - 2, 110, 20, 2);
    for (let i = 0; i < 6; i++) { f.fillRect(x + 2 + i * 2, 102 + i * 9, 2, 2); f.fillRect(x + 12 - i * 2, 102 + i * 9, 2, 2); }
  }
  f.fillStyle = "#2b2733";
  for (let x = 0; x < TILE; x++) f.fillRect(x, 101 + Math.round(Math.sin((x / 128) * Math.PI) * -4 + 4), 1, 1);
  const [mid, m] = canvas(TILE, VH);
  for (let x = 0; x < TILE; x += 100 + Math.floor(r() * 30)) {
    const w = 60 + Math.floor(r() * 26), h = 50 + Math.floor(r() * 30);
    m.fillStyle = "#1a1a21"; m.fillRect(x, GROUND - h, w, h);
    m.fillStyle = "#24242c"; m.fillRect(x, GROUND - h, w, 3);
    for (let y = GROUND - h + 8; y < GROUND - 6; y += 7) for (let wx = x + 5; wx < x + w - 5; wx += 6) { m.fillStyle = r() < 0.2 ? "#ff5b1f" : r() < 0.25 ? "#6fa98f" : "#202028"; m.fillRect(wx, y, 3, 2); }
    // dish or antenna on the roof
    if (r() < 0.5) { m.fillStyle = "#2c2c36"; m.fillRect(x + 10, GROUND - h - 8, 10, 3); m.fillRect(x + 12, GROUND - h - 10, 6, 2); m.fillRect(x + 14, GROUND - h - 5, 2, 5); }
    else { m.fillStyle = "#2c2c36"; m.fillRect(x + w - 12, GROUND - h - 18, 1, 18); m.fillStyle = "#ff5b1f"; m.fillRect(x + w - 12, GROUND - h - 19, 1, 1); }
  }
  const [near, n] = canvas(TILE, VH);
  for (let x = 0; x < TILE; x += 64) { n.fillStyle = "#121217"; n.fillRect(x, GROUND - 26, 2, 26); }
  n.fillStyle = "#121217";
  for (let x = 0; x < TILE; x++) n.fillRect(x, GROUND - 24 + Math.round(Math.sin(((x % 64) / 64) * Math.PI) * 4), 1, 1);
  return {
    id: "infra", sky, pit: "#07070a", edge: "#ff5b1f", ink: "#f3f0e8",
    layers: [{ canvas: far, factor: 0.1 }, { canvas: mid, factor: 0.35 }, { canvas: near, factor: 0.75 }],
    ground: (ctx, off) => {
      ctx.fillStyle = "#3a3a44"; ctx.fillRect(0, GROUND, VW, 2);
      ctx.fillStyle = "#23232a"; ctx.fillRect(0, GROUND + 2, VW, VH - GROUND);
      ctx.fillStyle = "#2c2c34";
      for (let x = -(off % 36); x < VW; x += 36) ctx.fillRect(x, GROUND + 2, 1, VH - GROUND);
      ctx.fillStyle = "#7a2f12"; ctx.fillRect(0, GROUND + 12, VW, 2);
      ctx.fillStyle = "#ff5b1f";
      for (let x = -((off * 1.5) % 60); x < VW; x += 60) ctx.fillRect(x, GROUND + 12, 8, 2);
    },
  };
}

/* ------------------------------------------------------------------ BOSS -- */
function boss(): Theme {
  const [sky, s] = canvas(VW, VH);
  bands(s, ["#1c1210", "#2a1714", "#3d1c16", "#5b2318", "#8a2f1c", "#c4441f", "#ff5b1f"], 0, GROUND);
  const r = rng(71);
  const [far, f] = canvas(TILE, VH);
  // Towers of paperwork on the horizon.
  for (let x = 0; x < TILE; x += 20 + Math.floor(r() * 16)) {
    const w = 18 + Math.floor(r() * 12), h = 30 + Math.floor(r() * 70);
    wrap(x, w, (xx) => {
      f.fillStyle = "#3a201a"; f.fillRect(xx, 160 - h, w, h + 30);
      f.fillStyle = "#4a2a22"; for (let y = 160 - h + 3; y < 160; y += 4) f.fillRect(xx + (r() < 0.5 ? 1 : 2), y, w - 3, 1);
    });
  }
  const [mid, m] = canvas(TILE, VH);
  for (let x = 0; x < TILE; x += 60 + Math.floor(r() * 30)) {
    // filing cabinet with paper sticking out
    m.fillStyle = "#2b1b17"; m.fillRect(x, GROUND - 48, 24, 48);
    m.fillStyle = "#3a2620"; for (let y = GROUND - 46; y < GROUND; y += 12) m.fillRect(x + 2, y, 20, 10);
    m.fillStyle = "#c9c2b2"; for (let y = GROUND - 44; y < GROUND; y += 12) m.fillRect(x + 4 + Math.floor(r() * 10), y - 2, 6, 3);
    m.fillStyle = "#ffb347"; m.fillRect(x + 26, GROUND - 30, 6, 6); m.fillRect(x + 34, GROUND - 22, 6, 6);
  }
  return {
    id: "boss", sky, pit: "#0a0605", edge: "#ffb347", ink: "#f3f0e8",
    layers: [{ canvas: far, factor: 0.12 }, { canvas: mid, factor: 0.45 }],
    ground: (ctx, off) => {
      ctx.fillStyle = "#ffb347"; ctx.fillRect(0, GROUND, VW, 1);
      ctx.fillStyle = "#3b2a26"; ctx.fillRect(0, GROUND + 1, VW, VH - GROUND);
      ctx.fillStyle = "#4a3530";
      for (let x = -(off % 16); x < VW; x += 16) for (let y = GROUND + 4; y < VH; y += 8) ctx.fillRect(x + ((y / 8) % 2) * 8, y, 4, 2);
    },
  };
}

const BUILDERS: Record<ThemeId, () => Theme> = { city, office, data, infra, boss };
const cache = new Map<ThemeId, Theme>();
export function getTheme(id: ThemeId): Theme {
  let t = cache.get(id);
  if (!t) { t = BUILDERS[id](); cache.set(id, t); }
  return t;
}
export function clearThemes() { cache.clear(); }

export function drawBackground(ctx: CanvasRenderingContext2D, theme: Theme, offset: number, still: boolean) {
  ctx.drawImage(theme.sky, 0, 0);
  for (const l of theme.layers) {
    const o = still ? 0 : Math.floor((offset * l.factor) % TILE);
    ctx.drawImage(l.canvas, -o, 0);
    if (TILE - o < VW) ctx.drawImage(l.canvas, TILE - o, 0);
  }
  theme.ground(ctx, Math.floor(offset));
}
