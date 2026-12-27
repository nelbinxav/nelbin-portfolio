import { drawSide, jump, mix, run, stand, type Pose } from "@/components/nelbin/figure";
import { paint } from "@/components/nelbin/draw";

/**
 * Coffee run. One button: jump. Nelbin carries a tray of coffee; bumping into something costs a cup,
 * and the run ends when the tray is empty. Every 100 metres a new roll of paper comes down behind.
 */
export type Mode = "idle" | "run" | "paused" | "over";
export interface Run { start(): void; press(): void; release(): void; pause(): void; resume(): void; destroy(): void; mode(): Mode }

const H = 400, GROUND = 336, S = 0.68, GRAVITY = 2150, LEAP = 735, FULL = 5;
const papers = [["#b6bee2", "#929ccb"], ["#ecc873", "#d0a545"], ["#b8ccb7", "#8faa90"], ["#e6b8a8", "#cb9080"], ["#b9cedd", "#8fabc0"]];

type Kind = "cone" | "puddle" | "dog" | "boxes" | "plant" | "pigeon";
const size: Record<Kind, [number, number]> = { cone: [30, 42], puddle: [74, 5], dog: [66, 27], boxes: [42, 46], plant: [30, 52], pigeon: [32, 20] };
interface Thing { kind: Kind; x: number; y: number; hit: boolean; near?: boolean }
interface Cup { x: number; y: number; vx: number; vy: number; r: number; vr: number; life: number }

/* ---------- drawings: flat paper shapes ---------- */
const fill = (c: CanvasRenderingContext2D, color: string, d: string) => { c.fillStyle = color; c.fill(new Path2D(d)); };
const line = (c: CanvasRenderingContext2D, color: string, w: number, d: string) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = "round"; c.stroke(new Path2D(d)); };

function cup(c: CanvasRenderingContext2D, x: number, y: number, k = 1, r = 0) {
  c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k);
  fill(c, "#fffaf2", "M-5 -15L5 -15L3.8 0L-3.8 0Z");
  fill(c, "#ff5b1f", "M-4.7 -10.5L4.7 -10.5L4.2 -4.5L-4.2 -4.5Z");
  fill(c, "#3a2a22", "M-5.8 -17.2Q0 -19 5.8 -17.2L5.6 -14.6L-5.6 -14.6Z");
  c.restore();
}

const things: Record<Kind, (c: CanvasRenderingContext2D, t: number, th: Thing) => void> = {
  cone(c) {
    fill(c, "#d84a14", "M-15 -5L15 -5L15 0L-15 0Z"); fill(c, "#ff5b1f", "M-10 -5L-2.5 -42L2.5 -42L10 -5Z");
    fill(c, "#fffaf2", "M-7.6 -17L-5.6 -27L5.6 -27L7.6 -17Z");
  },
  puddle(c) {
    fill(c, "#4f7896", "M-37 2C-38 -4 -20 -5 -8 -4.5C4 -8 30 -6 36 -1C42 5 22 8 4 7C-14 9 -34 8 -37 2Z");
    line(c, "#a9cbe0", 2, "M-22 0Q-12 -3 -2 -1M12 2Q20 0 26 1.5");
  },
  dog(c, t, th) {
    const b = Math.sin(t * 2) * 1.2;
    line(c, "#a8652f", 5, "M-26 -7C-36 -6 -34 3 -22 -2");
    fill(c, "#c07a3d", `M-31 0C-33 -${18 + b} -14 -${28 + b} 2 -${23 + b}C14 -${20 + b} 20 -10 22 0Z`);
    fill(c, "#a8652f", "M-20 0C-22 -12 -6 -14 -2 0Z");
    fill(c, "#c98548", "M8 0C4 -12 12 -20 22 -18C28 -17 31 -10 37 -7C40 -4 38 0 34 0Z");
    fill(c, "#8a4f22", "M12 -17C10 -9 14 -3 19 -5C22 -9 21 -16 18 -19Z"); fill(c, "#2a1a12", "M35 -8.4a2.6 2.4 0 1 0 5 0a2.6 2.4 0 1 0 -5 0Z");
    line(c, "#2a1a12", 1.6, th.hit ? "M25 -11.5L25 -10.5" : "M23 -10Q25.5 -8 28 -10");
  },
  boxes(c) {
    fill(c, "#b98650", "M-21 0L-21 -25L21 -25L21 0Z"); fill(c, "#e6cfa6", "M-4 -25L4 -25L4 0L-4 0Z");
    fill(c, "#c99a63", "M-14 -25L-14 -46L15 -46L15 -25Z"); fill(c, "#e6cfa6", "M-2.5 -46L3.5 -46L3.5 -25L-2.5 -25Z"); fill(c, "#9c6d3c", "M-21 -25L21 -25L21 -23.4L-21 -23.4Z");
  },
  plant(c) {
    fill(c, "#2f5d50", "M-2 -18C-20 -22 -20 -40 -15 -46C-6 -42 0 -32 0 -18Z"); fill(c, "#3e7565", "M0 -18C-6 -36 -2 -50 4 -54C10 -46 10 -30 2 -18Z"); fill(c, "#2f5d50", "M2 -18C6 -32 14 -40 20 -38C22 -28 14 -18 2 -18Z");
    fill(c, "#b4532f", "M-12 -19L12 -19L8.5 0L-8.5 0Z"); fill(c, "#cf6a42", "M-13.5 -22L13.5 -22L13 -16.5L-13 -16.5Z");
  },
  pigeon(c, t) {
    const w = Math.sin(t * 17) * 13;
    fill(c, "#5c6472", "M16 4C10 -4 -2 -7 -9 -5C-13 -8 -18 -5 -17 -1C-12 7 4 8 20 7Z"); fill(c, "#ff5b1f", "M-17 -2.5L-22 0L-16.5 0.5Z");
    fill(c, "#7c8595", `M-4 -2C0 ${-6 - w} 8 ${-10 - w} 14 ${-6 - w}C12 0 6 3 -2 2Z`); fill(c, "#161519", "M-14.4 -3.4a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0Z");
  },
};

/** A street in Bengaluru, cut from the same paper as the sky: flats with water tanks, rain trees and coconut palms. */
const TILE = 1440;
function streets() {
  const far = new Path2D(), lit = new Path2D(), near = new Path2D();
  const flats = [[0, 110, 150], [120, 80, 205], [214, 130, 120], [360, 90, 180], [466, 70, 235], [548, 140, 140], [712, 86, 196], [810, 120, 110], [948, 76, 220], [1036, 130, 160], [1184, 84, 128], [1282, 110, 190]];
  flats.forEach(([x, w, h], i) => {
    far.rect(x, GROUND - h, w, h);
    if (i % 2) { far.rect(x + 14, GROUND - h - 22, 24, 16); far.rect(x + 17, GROUND - h - 8, 3, 10); far.rect(x + 32, GROUND - h - 8, 3, 10); } else far.rect(x - 4, GROUND - h - 5, w + 8, 6);
    for (let y = GROUND - h + 18; y < GROUND - 40; y += 30) for (let k = x + 12; k < x + w - 16; k += 24) if ((k * 3 + y * 7 + i) % 5 < 3) lit.rect(k, y, 11, 15);
  });
  const blob = (x: number, y: number, r: number) => { near.moveTo(x + r, y); near.arc(x, y, r, 0, 7); };
  for (const [x, k] of [[90, 1], [620, 1.2], [1120, 0.95]]) {
    near.rect(x - 5 * k, GROUND - 80 * k, 10 * k, 80 * k);
    blob(x, GROUND - 112 * k, 40 * k); blob(x - 36 * k, GROUND - 92 * k, 28 * k); blob(x + 38 * k, GROUND - 94 * k, 30 * k); blob(x + 10 * k, GROUND - 82 * k, 30 * k);
  }
  for (const [x, h] of [[340, 190], [392, 150], [880, 205], [1340, 170]]) {
    near.addPath(new Path2D(`M${x - 5} ${GROUND}Q${x - 2} ${GROUND - h / 2} ${x + 12} ${GROUND - h}L${x + 17} ${GROUND - h}Q${x + 6} ${GROUND - h / 2} ${x + 5} ${GROUND}Z`));
    for (const [a, b] of [[-62, 18], [-50, -20], [-14, -38], [30, -32], [58, -6], [52, 28]]) near.addPath(new Path2D(`M${x + 14} ${GROUND - h + 3}Q${x + 14 + a * 0.5} ${GROUND - h + b - 20} ${x + 14 + a} ${GROUND - h + b + 8}Q${x + 14 + a * 0.45} ${GROUND - h + b * 0.6 + 4} ${x + 14} ${GROUND - h + 3}Z`));
  }
  return { far, lit, near };
}

export function createRun(cv: HTMLCanvasElement, on: { metres(n: number): void; end(n: number): void; change(m: Mode): void }): Run {
  const ctx = cv.getContext("2d")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const town = streets();
  let mode: Mode = "idle", raf = 0, last = 0, seen = false, W = 800, u = 1, px = 150;
  let t = 0, dist = 0, speed = 0, step = 0, y = 0, vy = 0, held = false, buffer = 0, coyote = 0, cups = 3, safe = 0, slow = 0, next = 0, nextCup = 0, air = 0;
  let paper = 0, old = 0, roll = 1;
  let list: Thing[] = [], treats: { x: number; y: number }[] = [], loose: Cup[] = [], tray: [number, number] = [0, 0];

  const fresh = () => { dist = 0; step = 0; y = 0; vy = 0; cups = 3; safe = 0; slow = 0; next = 1.3; nextCup = 6; air = 0; held = false; buffer = 0; list = []; treats = []; loose = []; old = paper; paper = 0; roll = old === 0 ? 1 : 0; };
  const set = (m: Mode) => { mode = m; on.change(m); };

  function fit() {
    const k = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    u = cv.height / H; W = cv.width / u; px = Math.max(64, Math.min(230, W * 0.2));
    draw();
  }

  function spawn() {
    const m = dist / 50;
    const pool: Kind[] = ["cone", "puddle", "dog", "boxes"];
    if (m > 80) pool.push("plant", "puddle");
    if (m > 200) pool.push("pigeon", "pigeon");
    const kind = pool[Math.floor(Math.random() * pool.length)];
    list.push({ kind, x: W + 60, y: kind === "pigeon" ? 176 : 0, hit: false });
    // time between two things, never too short to land and jump again
    next = 1.02 + Math.random() * Math.max(0.35, 1 - m / 900);
  }

  function update(dt: number) {
    t += dt;
    if (roll < 1) roll = calm ? 1 : Math.min(1, roll + dt / 0.95);
    for (const c of loose) { c.vy += 1500 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt; c.life -= dt; if (c.y > GROUND) { c.y = GROUND; c.vy *= -0.3; c.vx *= 0.6; c.vr *= 0.4; } }
    loose = loose.filter((c) => c.life > 0);
    if (mode !== "run") return;

    slow = Math.max(0, slow - dt); safe = Math.max(0, safe - dt);
    // narrow screens show less of the road, so everything moves a little slower there
    speed = Math.min(540, 290 + dist / 110) * Math.min(1, Math.max(0.74, W / 900)) * (1 - 0.45 * Math.min(1, slow / 0.5));
    const before = Math.floor(dist / 5000);
    dist += speed * dt; step += (speed * dt) / 215;
    if (Math.floor(dist / 5000) > before) { old = paper; paper = (paper + 1) % papers.length; roll = 0; }
    on.metres(Math.floor(dist / 50));

    // jump: a press just before landing still counts, and so does one just after leaving the ground
    buffer = Math.max(0, buffer - dt); coyote = y === 0 ? 0.08 : Math.max(0, coyote - dt);
    if (buffer > 0 && coyote > 0) { vy = LEAP; buffer = 0; coyote = 0; y = 0.01; }
    if (y > 0) { if (!held && vy > 330) vy = 330; vy -= GRAVITY * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; } }
    air += ((y > 0 ? 1 : 0) - air) * Math.min(1, dt * 16);

    next -= dt; if (next <= 0) spawn();
    nextCup -= dt;
    if (nextCup <= 0) { if (cups < FULL) treats.push({ x: W + 40 + speed * 0.5, y: 96 + Math.random() * 80 }); nextCup = 5 + Math.random() * 4; }

    for (const o of list) {
      o.x -= (speed + (o.kind === "pigeon" ? 70 : 0)) * dt;
      const [w, h] = size[o.kind], reach = w / 2 + 9;
      if (o.hit || safe > 0 || Math.abs(o.x - px) > reach - 4) continue;
      const bump = o.kind === "puddle" ? y < 3 && Math.abs(o.x - px) < w / 2 - 4 : y < o.y + h - 6 && y + 142 > o.y + 4;
      if (bump) {
        o.hit = true; safe = 1.25; slow = 0.8; cups -= 1;
        loose.push({ x: px + tray[0], y: GROUND - y + tray[1], vx: 60 + Math.random() * 80, vy: -330, r: 0, vr: 7, life: 1.6 });
        if (cups <= 0) { set("over"); on.end(Math.floor(dist / 50)); y = 0; vy = 0; air = 0; return; }
      }
    }
    for (const c of treats) { c.x -= speed * dt; if (Math.abs(c.x - px - 8) < 30 && c.y > y - 6 && c.y < y + 158) { c.x = -999; cups = Math.min(FULL, cups + 1); } }
    list = list.filter((o) => o.x > -90); treats = treats.filter((c) => c.x > -60);
  }

  function pose(): Pose {
    if (mode === "idle" || mode === "over") return { ...stand(t * 1.6), mood: mode === "over" ? "ouch" : t % 3.8 < 0.14 ? "blink" : "calm" };
    const p = mix(run(step), jump(vy > -40), air);
    if (y > 0) p.air = 0;
    return { ...p, mood: safe > 0.6 ? "ouch" : y > 0 ? "grin" : t % 3.8 < 0.12 ? "blink" : "calm" };
  }

  function sheet(i: number) {
    const [hi, lo] = papers[i], g = ctx.createRadialGradient(W * 0.5, H * 0.42, 20, W * 0.5, H * 0.42, Math.max(W * 0.62, H));
    g.addColorStop(0, hi); g.addColorStop(1, lo); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function layer(p: Path2D, color: string, shift: number) {
    ctx.fillStyle = color;
    for (let x = -(((shift % TILE) + TILE) % TILE); x < W; x += TILE) { ctx.save(); ctx.translate(x, 0); ctx.fill(p); ctx.restore(); }
  }
  const shadow = (x: number, w: number, a = 0.2) => { ctx.fillStyle = `rgb(40 28 18 / ${a})`; ctx.beginPath(); ctx.ellipse(x, GROUND + 3, w, w * 0.11 + 1.5, 0, 0, 7); ctx.fill(); };

  function draw() {
    ctx.setTransform(u, 0, 0, u, 0, 0);
    sheet(old);
    if (roll >= 1) sheet(paper);
    else {
      const e = 1 - Math.pow(1 - roll, 2.6), edge = e * (H + 30);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, edge); ctx.clip(); sheet(paper); ctx.restore();
      const g = ctx.createLinearGradient(0, edge - 14, 0, edge + 12);
      g.addColorStop(0, "rgb(0 0 0 / 0.1)"); g.addColorStop(0.35, "rgb(255 255 255 / 0.55)"); g.addColorStop(1, "rgb(0 0 0 / 0.3)");
      ctx.fillStyle = papers[paper][1]; ctx.fillRect(0, edge - 14, W, 26); ctx.fillStyle = g; ctx.fillRect(0, edge - 14, W, 26);
    }
    layer(town.far, "rgb(45 32 24 / 0.1)", dist * 0.16); layer(town.lit, "rgb(255 250 240 / 0.24)", dist * 0.16);
    layer(town.near, "rgb(45 32 24 / 0.15)", dist * 0.42);
    // the road: a strip of darker paper with a few marks that show the speed
    ctx.fillStyle = "rgb(45 32 24 / 0.13)"; ctx.fillRect(0, GROUND - 4, W, H);
    ctx.fillStyle = "rgb(255 250 240 / 0.5)";
    for (let x = -(dist % 130); x < W; x += 130) ctx.fillRect(x, GROUND + 32, 58, 5);

    for (const o of list) {
      if (o.kind !== "puddle") shadow(o.x, size[o.kind][0] * 0.6, o.kind === "pigeon" ? 0.08 : 0.2);
      ctx.save(); ctx.translate(o.x, GROUND - o.y); things[o.kind](ctx, t, o); ctx.restore();
    }
    if (mode === "idle" && W > 560) { const x = W - Math.min(150, W * 0.16); shadow(x, 38); ctx.save(); ctx.translate(x, GROUND); things.dog(ctx, t, { kind: "dog", x: 0, y: 0, hit: false }); ctx.restore(); }
    for (const c of treats) { const bob = Math.sin(t * 5 + c.x / 80) * 4; ctx.fillStyle = "rgb(255 250 240 / 0.6)"; ctx.beginPath(); ctx.arc(c.x, GROUND - c.y + bob - 12, 21, 0, 7); ctx.fill(); cup(ctx, c.x, GROUND - c.y + bob, 1.45); }

    // Nelbin, with the tray held level in the near hand
    shadow(px, 26 * (1 - Math.min(0.55, y / 260)), 0.24 * (1 - Math.min(0.6, y / 240)));
    const p = pose(), sway = mode === "run" ? Math.sin(step * Math.PI * 4) * 4 : Math.sin(t * 1.6) * 1.5;
    const fig = drawSide({ ...p, armNear: [22 + sway, 74 - sway - p.lean * 0.4] });
    ctx.save();
    ctx.globalAlpha = mode === "run" && safe > 0 && !calm && Math.floor(safe * 11) % 2 ? 0.45 : 1;
    ctx.translate(px, GROUND - y); ctx.scale(S, S);
    paint(ctx, fig.shapes);
    const [hx, hy] = fig.handNear; tray = [hx * S + 8, hy * S - 6];
    for (let i = 0; i < cups; i++) cup(ctx, hx + 6 + (i - (cups - 1) / 2) * 12.5, hy - 5, 1.12, -sway * 0.006);
    fill(ctx, "#fffaf2", `M${hx - 28} ${hy - 5.6}L${hx + 40} ${hy - 5.6}L${hx + 36} ${hy - 1}L${hx - 24} ${hy - 1}Z`);
    ctx.restore();
    for (const c of loose) cup(ctx, c.x, c.y, 0.8, c.r);
  }

  const tick = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000); last = now;
    if (mode !== "paused") update(dt);
    draw();
    raf = seen && mode !== "paused" && !(calm && mode !== "run") ? requestAnimationFrame(tick) : 0;
  };
  const go = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  const ro = new ResizeObserver(fit); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen && mode === "run") set("paused"); go(); }, { threshold: 0.12 });
  io.observe(cv);
  fit();

  return {
    start() { fresh(); on.metres(0); set("run"); go(); },
    press() { if (mode === "run") { held = true; buffer = 0.13; } },
    release() { held = false; },
    pause() { if (mode === "run") { held = false; set("paused"); } },
    resume() { if (mode === "paused") { set("run"); go(); } },
    mode: () => mode,
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); },
  };
}
