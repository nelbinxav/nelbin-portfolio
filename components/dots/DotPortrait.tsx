"use client";

import { useEffect, useRef, useState } from "react";
import { portrait } from "@/content/portrait-dots";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const TAU = Math.PI * 2;
const GATHER_MS = 1700;
const ease = (t: number) => 1 - Math.pow(1 - t, 4);

function unpack() {
  const n = portrait.count;
  const home = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const s = portrait.packed.slice(i * 5, i * 5 + 5);
    home[i * 3] = parseInt(s.slice(0, 2), 36);
    home[i * 3 + 1] = parseInt(s.slice(2, 4), 36);
    home[i * 3 + 2] = parseInt(s[4], 36) / 9 + 1;
  }
  return home;
}

/**
 * The portrait, drawn from 5,000 dots. They start as a scattered list across the hero and gather into a face.
 * A lens under the pointer shows the photo; the button opens the lens over the whole portrait.
 * Drawing stops as soon as nothing is moving. Without JavaScript the still image shows instead.
 */
export function DotPortrait({ alt }: { alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const open = useRef(false);
  const wake = useRef(() => {});
  const [live, setLive] = useState(false);
  const [photo, setPhoto] = useState(false);

  useEffect(() => {
    const cv = canvas.current!, el = box.current!, stage = cv.parentElement!;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const home = unpack();
    const n = portrait.count;
    const from = new Float32Array(n * 3); // start x, start y (share of the stage), delay
    for (let i = 0; i < n; i++) { from[i * 3] = Math.random(); from[i * 3 + 1] = Math.random(); from[i * 3 + 2] = Math.random() * 0.35; }

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const img = new Image();
    img.src = `${BASE}/photos/cutout.webp`;
    img.onload = () => run();
    const lensCv = document.createElement("canvas");
    const lctx = lensCv.getContext("2d")!;

    let W = 0, H = 0, ox = 0, oy = 0, k = 1, dpr = 1, raf = 0, began = 0;
    let settled = still.matches;
    const lens = { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0 };

    const measure = () => {
      const a = stage.getBoundingClientRect(), b = el.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      W = a.width; H = a.height; ox = b.left - a.left; oy = b.top - a.top; k = b.width / portrait.width;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      if (open.current) aimAll();
      run();
    };
    const aimAll = () => { lens.tx = ox + portrait.width * k * 0.5; lens.ty = oy + portrait.height * k * 0.45; lens.tr = portrait.height * k * 1.1; };

    const draw = (now: number) => {
      raf = 0;
      if (!began) began = now;
      const t = settled ? 1 : Math.min(1, (now - began) / GATHER_MS);
      if (t === 1) settled = true;
      const f = still.matches ? 1 : 0.16;
      lens.x += (lens.tx - lens.x) * f; lens.y += (lens.ty - lens.y) * f; lens.r += (lens.tr - lens.r) * (still.matches ? 1 : 0.1);
      if (lens.r < 0.5 && lens.tr === 0) lens.r = 0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const R = lens.r;
      if (R > 1 && img.complete && img.naturalWidth) {
        const pw = Math.ceil(portrait.width * k * dpr), ph = Math.ceil(portrait.height * k * dpr);
        if (lensCv.width !== pw || lensCv.height !== ph) { lensCv.width = pw; lensCv.height = ph; }
        lctx.globalCompositeOperation = "copy";
        lctx.drawImage(img, 0, 0, pw, ph);
        lctx.globalCompositeOperation = "destination-in";
        const g = lctx.createRadialGradient((lens.x - ox) * dpr, (lens.y - oy) * dpr, R * 0.72 * dpr, (lens.x - ox) * dpr, (lens.y - oy) * dpr, R * dpr);
        g.addColorStop(0, "#000"); g.addColorStop(1, "transparent");
        lctx.fillStyle = g; lctx.fillRect(0, 0, pw, ph);
        ctx.drawImage(lensCv, ox, oy, portrait.width * k, portrait.height * k);
      }
      ctx.fillStyle = "#141414";
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        let x = ox + home[i * 3] * k, y = oy + home[i * 3 + 1] * k, r = home[i * 3 + 2] * k;
        if (t < 1) {
          const e = ease(Math.max(0, Math.min(1, (t - from[i * 3 + 2]) / 0.65)));
          const sx = from[i * 3] * W, sy = from[i * 3 + 1] * H;
          x = sx + (x - sx) * e; y = sy + (y - sy) * e; r = 1.1 + (r - 1.1) * e;
        }
        if (R > 1) {
          const dx = x - lens.x, dy = y - lens.y, d = Math.hypot(dx, dy);
          if (d < R * 0.8) continue;
          // dots at the rim are pushed outwards, as if the lens parts them
          if (d < R * 1.35) { const p = (1 - (d - R * 0.8) / (R * 0.55)) * Math.min(12, R * 0.12); x += (dx / d) * p; y += (dy / d) * p; }
        }
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
      }
      ctx.fill();
      const moving = Math.abs(lens.tr - lens.r) > 0.4 || (lens.tr > 0 && Math.hypot(lens.tx - lens.x, lens.ty - lens.y) > 0.3);
      if (!settled || moving) run();
    };
    const run = () => { if (!raf) raf = requestAnimationFrame(draw); };

    const move = (e: PointerEvent) => {
      if (open.current) return;
      const a = stage.getBoundingClientRect();
      lens.tx = e.clientX - a.left; lens.ty = e.clientY - a.top;
      if (lens.r < 1) { lens.x = lens.tx; lens.y = lens.ty; }
      lens.tr = Math.max(64, portrait.width * k * 0.2);
      run();
    };
    const leave = () => { if (!open.current) { lens.tr = 0; run(); } };
    wake.current = () => {
      if (open.current) { aimAll(); if (lens.r < 1) { lens.x = lens.tx; lens.y = lens.ty; } } else lens.tr = 0;
      run();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(stage); ro.observe(el);
    measure();
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    for (const ev of ["pointerleave", "pointercancel"] as const) el.addEventListener(ev, leave);
    setLive(true);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      img.onload = null;
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      for (const ev of ["pointerleave", "pointercancel"] as const) el.removeEventListener(ev, leave);
    };
  }, []);

  const toggle = () => { open.current = !open.current; setPhoto(open.current); wake.current(); };

  return (
    <>
      <canvas ref={canvas} className="dot-canvas" aria-hidden="true" />
      <figure className="dot-figure">
        <div ref={box} className="dot-box" data-live={live}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
          <img src={`${BASE}/photos/dots.webp`} alt={alt} width={portrait.width} height={portrait.height} />
        </div>
        <figcaption className="dot-cap">
          <span>5,000 dots. Each one stands for 1,000 lead records I&apos;ve worked with.</span>
          {live ? <button type="button" onClick={toggle}>{photo ? "Back to the dots" : "Show the photo"}</button> : null}
        </figcaption>
      </figure>
    </>
  );
}
