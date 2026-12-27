"use client";

import { useEffect, useRef } from "react";

const COUNT = 520;
const TAU = Math.PI * 2;

/**
 * Dots moving through the stages of a plan. Some leave at every gate; the few that reach the end are orange.
 * Runs across on wide screens and down on phones. An illustration: the proportions are not real figures.
 */
export function DotStream({ stages, first, active }: { stages: number; first: number; active: number | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const view = useRef({ stages, first, active });
  const redraw = useRef(() => {});

  useEffect(() => { view.current = { stages, first, active }; redraw.current(); }, [stages, first, active]);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    // golden-ratio spacing: even coverage, and the same picture every time
    const p = Array.from({ length: COUNT }, (_, i) => ({ at: (i * 0.61803) % 1, rank: (i * 0.75488) % 1, side: ((i * 0.56984) % 1) * 2 - 1, speed: 0.85 + ((i * 0.33) % 1) * 0.3 }));
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, seen = false;

    const paint = () => {
      const { stages: n, first: f, active: a } = view.current;
      const down = H > W;
      const L = down ? H : W, half = (down ? W : H) / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (let g = 0; g < n; g++) {
        const at = ((g + 0.5) / n) * L, reach = half * (1 - 0.72 * ((g + 0.5) / n));
        const on = g === (a ?? f);
        ctx.fillStyle = on ? "#ff5b1f" : "rgb(242 242 239 / 0.28)";
        const t = on ? 3 : 1;
        if (down) ctx.fillRect(half - reach, at, reach * 2, t); else ctx.fillRect(at, half - reach, t, reach * 2);
      }
      for (const d of p) {
        // the last gate this dot gets past
        const stop = d.rank < 0.1 ? n : Math.min(n - 1, Math.floor(((d.rank - 0.1) / 0.9) * n));
        const end = stop === n ? 1.02 : (stop + 0.5) / n;
        const over = d.at - end;
        const fade = over > 0 ? 1 - over * n * 1.6 : 1;
        if (fade <= 0) continue;
        const along = d.at * L;
        let off = d.side * half * (1 - 0.72 * d.at) * 0.94;
        if (over > 0) off += Math.sign(d.side || 1) * over * L * 0.7;
        const won = stop === n;
        ctx.globalAlpha = won ? 1 : 0.75 * fade;
        ctx.fillStyle = won ? "#ff5b1f" : "#f2f2ef";
        ctx.beginPath();
        ctx.arc(down ? half + off : along, down ? along : half + off, won ? 3.6 : 2.1, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min(50, now - (last || now)) / 1000;
      last = now;
      for (const d of p) d.at = (d.at + dt * 0.075 * d.speed) % 1;
      paint();
      go();
    };
    const go = () => { if (!raf && seen && !still.matches && !document.hidden) raf = requestAnimationFrame(loop); };
    const halt = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
    const sync = () => { halt(); paint(); go(); };
    redraw.current = paint;

    const ro = new ResizeObserver(() => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      paint();
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); });
    io.observe(cv);
    document.addEventListener("visibilitychange", sync);
    still.addEventListener("change", sync);
    return () => { halt(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", sync); still.removeEventListener("change", sync); };
  }, []);

  return <canvas ref={ref} className="stream" aria-hidden="true" />;
}
