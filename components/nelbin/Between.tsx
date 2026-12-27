"use client";

import { useEffect, useRef } from "react";
import { drawSide, drawSit, walk } from "./figure";
import { Paths, redraw } from "./draw";

/**
 * Three small moments between the sections. They are decoration, so screen readers skip them.
 * With reduced motion they are still pictures; without JavaScript the first two are drawn by the server.
 */
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const PAPERS = ["#a9c1d3", "#e2ba61", "#a3bba3", "#d9a393", "#b9b2ac", "#9fa8d4"];

/* ---------- 1. Nelbin pulls the six papers across the page as you scroll ---------- */
const S = 0.94, GROUND = 236, STRIDE = 148 * S;

function pull(x: number) {
  const fig = drawSide({ ...walk(x / STRIDE), lean: 9, armNear: [-44, 8], armFar: [-36, 6] });
  const hx = x + fig.handNear[0] * S, hy = GROUND + fig.handNear[1] * S;
  const sheets = PAPERS.map((_, i) => {
    const y = GROUND - 40 + i * 8, h = hy - 6 + i * 2.2;
    const y2 = y + 8.6, h2 = h + 2.8;
    return `M-20 ${y}L${hx - 170} ${y}C${hx - 80} ${y} ${hx - 60} ${h} ${hx + 2} ${h}L${hx + 2} ${h2}C${hx - 56} ${h2} ${hx - 76} ${y2} ${hx - 170} ${y2}L-20 ${y2}Z`;
  });
  return { fig, sheets };
}

export function PaperWalk() {
  const root = useRef<HTMLDivElement>(null), man = useRef<SVGGElement>(null), roll = useRef<SVGGElement>(null);
  const first = pull(300);

  useEffect(() => {
    const el = root.current!;
    let raf = 0, x = NaN, seen = false;
    const goal = () => {
      const b = el.getBoundingClientRect();
      const t = (innerHeight - b.top) / (innerHeight + b.height);
      return -70 + (b.width + 260) * Math.min(1, Math.max(0, t * 1.12 - 0.08));
    };
    const draw = () => {
      const { fig, sheets } = pull(x);
      man.current!.setAttribute("transform", `translate(${x.toFixed(1)} ${GROUND}) scale(${S})`);
      redraw(man.current!, fig.shapes);
      sheets.forEach((d, i) => roll.current!.children[i].setAttribute("d", d));
    };
    if (still()) { x = el.clientWidth * 0.62; draw(); return; }
    const tick = () => {
      const g = goal();
      x = Number.isNaN(x) ? g : x + (g - x) * 0.14;
      draw();
      raf = seen && Math.abs(g - x) > 0.4 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (seen && !raf) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) x = NaN; wake(); }, { rootMargin: "60px" });
    io.observe(el);
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("scroll", wake); removeEventListener("resize", wake); };
  }, []);

  return (
    <div ref={root} className="walk" aria-hidden="true">
      <svg width="100%" height="250">
        <g ref={roll}>{first.sheets.map((d, i) => <path key={i} d={d} fill={PAPERS[i]} />)}</g>
        <g ref={man} transform={`translate(300 ${GROUND}) scale(${S})`}><Paths shapes={first.fig.shapes} /></g>
      </svg>
    </div>
  );
}

/* ---------- 2. Nelbin sits on the edge of the results, and looks at the pointer ---------- */
export function Sitter() {
  const svg = useRef<SVGSVGElement>(null), g = useRef<SVGGElement>(null);
  useEffect(() => {
    if (still()) return;
    const el = svg.current!;
    let raf = 0, look = 0, want = 0;
    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); want = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / 260)); };
    const tick = (t: number) => {
      look += (want - look) * 0.08;
      const s = t / 1000, blink = s % 4.2 < 0.13;
      redraw(g.current!, drawSit({ swing: [Math.sin(s * 2.1) * 11, Math.sin(s * 2.1 + 2.4) * 11], look, nod: look * 3 + Math.sin(s * 1.05) * 1.2, mood: blink ? "blink" : "calm" }));
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(tick); });
    io.observe(el);
    addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("pointermove", move); };
  }, []);
  return (
    <svg ref={svg} className="sitter" viewBox="-50 -120 100 190" aria-hidden="true">
      <g ref={g}><Paths shapes={drawSit({ swing: [7, -9] })} /></g>
    </svg>
  );
}

/* ---------- 3. Offcuts of the papers land on the floor, and can be swept about ---------- */
interface Bit { x: number; y: number; vx: number; vy: number; r: number; vr: number; tip: number; vt: number; rest: number; pts: number[]; color: string; wait: number }

export function Offcuts() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!, host = cv.parentElement!;
    let raf = 0, w = 0, h = 0, last = 0, seen = false, dropped = false;
    let bits: Bit[] = [];
    const size = () => {
      const was = w, k = Math.min(2, devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * k; cv.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0);
      if (was) for (const b of bits) b.x *= w / was;
      draw();
    };
    const make = () => {
      const n = Math.round(Math.min(64, 22 + w / 28));
      bits = Array.from({ length: n }, (_, i) => {
        const sides = 3 + (i % 3), s = 9 + Math.random() * 15, long = 0.5 + Math.random() * 0.9;
        const pts = Array.from({ length: sides }, (_, k) => { const a = (k / sides) * Math.PI * 2 + Math.random() * 0.7; return [Math.cos(a) * s * (1 + long * 0.5), Math.sin(a) * s * long]; }).flat();
        const heap = Math.random();
        return { x: Math.random() * w, y: -40 - Math.random() * 60, vx: (Math.random() - 0.5) * 60, vy: 0, r: Math.random() * 6, vr: (Math.random() - 0.5) * 5, tip: Math.random() * 6, vt: 3 + Math.random() * 4, rest: 5 + heap * heap * 26, pts, color: PAPERS[i % 6], wait: Math.random() * 1.1 };
      });
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const b of bits) {
        ctx.save(); ctx.translate(b.x, b.y); ctx.scale(1, 0.42 + 0.58 * Math.abs(Math.cos(b.tip))); ctx.rotate(b.r);
        ctx.beginPath(); for (let i = 0; i < b.pts.length; i += 2) ctx.lineTo(b.pts[i], b.pts[i + 1]); ctx.closePath();
        ctx.shadowColor = "rgb(40 30 20 / 0.28)"; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3;
        ctx.fillStyle = b.color; ctx.fill(); ctx.restore();
      }
    };
    const tick = (t: number) => {
      const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t;
      let busy = false;
      for (const b of bits) {
        if (b.wait > 0) { b.wait -= dt; busy = true; continue; }
        const floor = h - b.rest;
        if (b.y >= floor && b.vy >= 0) {
          b.y = floor; b.vy = 0; b.vx *= Math.exp(-7 * dt); b.vr *= Math.exp(-9 * dt); b.vt = 0;
          b.tip += (Math.round(b.tip / Math.PI) * Math.PI + 1.2 - b.tip) * Math.min(1, dt * 8);
          if (Math.abs(b.vx) > 2) busy = true;
        } else {
          busy = true;
          b.vy = Math.min(230, b.vy + 520 * dt); b.vx += Math.sin(t / 300 + b.rest) * 90 * dt; b.vx *= Math.exp(-0.9 * dt); b.y += b.vy * dt;
        }
        b.x += b.vx * dt; b.r += b.vr * dt; b.tip += b.vt * dt;
        if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx) * 0.5; } else if (b.x > w - 8) { b.x = w - 8; b.vx = -Math.abs(b.vx) * 0.5; }
      }
      draw();
      raf = busy && seen ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

    size(); make();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    if (still()) { for (const b of bits) { b.y = h - b.rest; b.tip = 1.2; } draw(); return () => ro.disconnect(); }

    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { dropped = true; wake(); } }, { rootMargin: "0px 0px -140px 0px" });
    io.observe(cv);
    let px = 0, py = 0, pt = 0;
    const sweep = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, dt = Math.max(8, e.timeStamp - pt);
      const vx = dt < 120 ? ((x - px) / dt) * 1000 : 0, vy = dt < 120 ? ((y - py) / dt) * 1000 : 0;
      px = x; py = y; pt = e.timeStamp;
      if (!dropped || y < 0) return;
      const tap = e.type === "pointerdown";
      for (const p of bits) {
        const dx = p.x - x, dy = p.y - y, near = 1 - Math.hypot(dx, dy) / (tap ? 130 : 70);
        if (near <= 0 || p.wait > 0) continue;
        const push = tap ? 320 : Math.min(420, Math.hypot(vx, vy) * 0.35);
        if (push < 20) continue;
        p.vx += (Math.sign(dx) * 0.5 + Math.max(-1, Math.min(1, vx / 600))) * push * near;
        p.vy = -push * near * (0.6 + Math.random() * 0.5); p.y -= 1;
        p.vr = (Math.random() - 0.5) * 12; p.vt = 4 + Math.random() * 5;
      }
      wake();
    };
    host.addEventListener("pointermove", sweep, { passive: true });
    host.addEventListener("pointerdown", sweep, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); host.removeEventListener("pointermove", sweep); host.removeEventListener("pointerdown", sweep); };
  }, []);
  return <canvas ref={ref} className="offcuts" aria-hidden="true" />;
}
