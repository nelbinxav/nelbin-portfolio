"use client";

import { useEffect, useMemo, useRef } from "react";
import { ANIMS, CELL_H, CELL_W, PALETTE, PORTRAIT, VICTORY, drawFront, drawSide, type AnimName } from "../character";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/* --------------------------------------------------------------- canvas -- */

function paint(ctx: CanvasRenderingContext2D, grid: string[], scale: number, ox = 0, oy = 0) {
  for (let y = 0; y < grid.length; y++)
    for (let x = 0; x < grid[y].length; x++) {
      const c = PALETTE[grid[y][x]];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
    }
}

function Pixels({ frames, scale, fps = 0, bg, label }: { frames: string[][]; scale: number; fps?: number; bg?: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const w = frames[0][0].length, h = frames[0].length;
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    let i = 0, raf = 0, last = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w * scale, h * scale);
      if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w * scale, h * scale); }
      paint(ctx, frames[i], scale);
    };
    draw();
    if (!fps || frames.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tick = (t: number) => {
      if (t - last > 1000 / fps) { last = t; i = (i + 1) % frames.length; draw(); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [frames, scale, fps, bg, w, h]);
  return <canvas ref={ref} width={w * scale} height={h * scale} role="img" aria-label={label} className="lab-px" />;
}

/** A small dark street with digital rain, to judge the sprite at real gameplay size. */
function Street({ frames, scale }: { frames: string[][]; scale: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const W = 240, H = 96;
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    let raf = 0, i = 0, last = 0, t0 = 0;
    const rain = Array.from({ length: 26 }, (_, k) => ({ x: (k * 37) % W, y: (k * 53) % H, v: 0.4 + ((k * 7) % 5) * 0.12 }));
    const blds = Array.from({ length: 12 }, (_, k) => ({ x: k * 22 - 4, w: 16 + ((k * 5) % 9), h: 30 + ((k * 13) % 34) }));
    const draw = (t: number) => {
      const dt = t0 ? (t - t0) / 16 : 1; t0 = t;
      ctx.fillStyle = "#07100c"; ctx.fillRect(0, 0, W * scale, H * scale);
      const s = scale;
      for (const b of blds) {
        ctx.fillStyle = "#0d1c16"; ctx.fillRect(b.x * s, (H - 14 - b.h) * s, b.w * s, b.h * s);
        ctx.fillStyle = "#1f4a35";
        for (let wy = H - 10 - b.h; wy < H - 18; wy += 5) for (let wx = b.x + 2; wx < b.x + b.w - 2; wx += 4) if ((wx * 3 + wy * 7) % 5 < 2) ctx.fillRect(wx * s, wy * s, s, 2 * s);
      }
      ctx.fillStyle = "#2a7a4a";
      for (const r of rain) { r.y += r.v * dt; if (r.y > H) r.y = -6; ctx.fillRect(r.x * s, Math.round(r.y) * s, s, 4 * s); }
      ctx.fillStyle = "#11241b"; ctx.fillRect(0, (H - 14) * s, W * s, 14 * s);
      ctx.fillStyle = "#2f8a52"; ctx.fillRect(0, (H - 14) * s, W * s, s);
      if (t - last > 1000 / 12) { last = t; i = (i + 1) % frames.length; }
      paint(ctx, frames[i], s, 60 * s, (H - 14 - CELL_H + 1) * s);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [frames, scale]);
  return <canvas ref={ref} width={W * scale} height={H * scale} role="img" aria-label={`Running at ${scale}x on a dark street`} className="lab-px" />;
}

/* ----------------------------------------------------------------- page -- */

const SAMPLES = [
  { hex: "#cb8a6d", note: "lit cheek (studio flash)" },
  { hex: "#9a6753", note: "jaw, half shadow" },
  { hex: "#96573e", note: "neck, shadow" },
];

export default function CharacterLab() {
  const sets = useMemo(() => {
    const side = Object.fromEntries((Object.keys(ANIMS) as AnimName[]).map((k) => [k, ANIMS[k].map(drawSide)])) as Record<AnimName, string[][]>;
    return { side, front: [drawFront()], victory: VICTORY.map(drawFront) };
  }, []);

  return (
    <main className="lab">
      <style>{CSS}</style>
      <header className="lab-head">
        <p className="lab-kicker">Out of the Grid · Phase 2 review</p>
        <h1>Character design preview</h1>
        <p>
          Everything below is drawn live from <code>components/grid-game/character.ts</code>: one skeleton and one head
          drawing for every frame, so the face and proportions cannot drift. Approve this before the full game is built.
        </p>
      </header>

      <section className="lab-sec">
        <h2>1 · Front portrait, traced from the photo</h2>
        <div className="lab-row">
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${BASE}/photos/profile-480.webp`} alt="Reference photo" width={240} height={320} className="lab-photo" />
            <figcaption>Reference photo</figcaption>
          </figure>
          <figure>
            <Pixels frames={[PORTRAIT]} scale={5} bg="#0b1410" label="Pixel portrait" />
            <figcaption>48 × 64 portrait at 5×: title screen</figcaption>
          </figure>
          <figure>
            <Pixels frames={[PORTRAIT]} scale={2} bg="#0b1410" label="Pixel portrait, small" />
            <figcaption>At 2×</figcaption>
          </figure>
        </div>
      </section>

      <section className="lab-sec">
        <h2>2 · Full body, front and side</h2>
        <div className="lab-row">
          <figure><Pixels frames={sets.front} scale={5} bg="#0b1410" label="Full-body standing, front" /><figcaption>Full-body standing (front)</figcaption></figure>
          <figure><Pixels frames={sets.side.idle} scale={5} fps={4} bg="#0b1410" label="Side idle" /><figcaption>Side idle · 4 frames</figcaption></figure>
          <figure><Pixels frames={sets.side.run} scale={5} fps={12} bg="#0b1410" label="Running" /><figcaption>Running · 8 frames</figcaption></figure>
          <figure><Pixels frames={sets.side.jump} scale={5} fps={5} bg="#0b1410" label="Jumping" /><figcaption>Jumping · 4 frames</figcaption></figure>
        </div>
      </section>

      <section className="lab-sec">
        <h2>3 · At gameplay size</h2>
        <p className="lab-note">The size he will actually appear on screen. 2× is a phone in landscape, 3× a laptop.</p>
        <div className="lab-col">
          <Street frames={sets.side.run} scale={2} />
          <Street frames={sets.side.run} scale={3} />
        </div>
      </section>

      <section className="lab-sec">
        <h2>4 · Pose frames (from the same rig)</h2>
        {(["run", "jump", "land", "slide", "hit"] as AnimName[]).map((k) => (
          <div key={k} className="lab-strip">
            <span className="lab-tag">{k} · {sets.side[k].length}</span>
            {sets.side[k].map((f, i) => <Pixels key={i} frames={[f]} scale={3} bg="#0b1410" label={`${k} frame ${i + 1}`} />)}
          </div>
        ))}
        <div className="lab-strip">
          <span className="lab-tag">victory · 4</span>
          {sets.victory.map((f, i) => <Pixels key={i} frames={[f]} scale={3} bg="#0b1410" label={`victory frame ${i + 1}`} />)}
          <Pixels frames={sets.victory} scale={3} fps={5} bg="#0b1410" label="victory animated" />
        </div>
      </section>

      <section className="lab-sec">
        <h2>5 · Skin tone check</h2>
        <p className="lab-note">Photo samples on the left. The sprite&apos;s base and shadow sit on the photo&apos;s mid and shadow values, not the flash highlight.</p>
        <div className="lab-swatches">
          {SAMPLES.map((s) => <div key={s.hex}><i style={{ background: s.hex }} /><span>{s.hex}<br />{s.note}</span></div>)}
          <div className="lab-gap" />
          {(["L", "S", "s", "D"] as const).map((k) => <div key={k}><i style={{ background: PALETTE[k] }} /><span>{PALETTE[k]}<br />{{ L: "sprite light", S: "sprite base", s: "sprite shadow", D: "sprite deep" }[k]}</span></div>)}
        </div>
      </section>

      <section className="lab-sec">
        <h2>6 · On the portfolio&apos;s cream</h2>
        <p className="lab-note">How he sits in the invitation section, before the game opens.</p>
        <div className="lab-cream">
          <Pixels frames={sets.side.idle} scale={3} fps={4} label="Idle on cream" />
          <Pixels frames={sets.front} scale={3} label="Front on cream" />
        </div>
      </section>
      <p className="lab-foot">Cell {CELL_W} × {CELL_H} px · figure ≈ 66 px tall · head ≈ 10 px crown to chin</p>
    </main>
  );
}

const CSS = `
.lab { background:#0b0f0d; color:#d7e4dc; padding: calc(var(--nav-h) + 2rem) var(--gutter) 4rem; min-height:100vh; }
.lab code { color:#8fe3ad; }
.lab-head { max-width: 760px; margin: 0 auto 2.5rem; }
.lab-head h1 { font-family: var(--font-mono); font-size: 1.75rem; margin: .5rem 0 1rem; color:#f3f0e8; }
.lab-kicker { font-family: var(--font-mono); font-size: .75rem; letter-spacing: .08em; text-transform: uppercase; color:#5fd38a; }
.lab-sec { max-width: 1200px; margin: 0 auto 3rem; border-top: 1px solid #1f2d26; padding-top: 1.5rem; }
.lab-sec h2 { font-family: var(--font-mono); font-size: .95rem; color:#f3f0e8; margin-bottom: 1rem; }
.lab-note { color:#93a59b; font-size:.9rem; margin: -.5rem 0 1rem; }
.lab-row { display:flex; flex-wrap:wrap; gap: 1.5rem; align-items:flex-end; }
.lab-col { display:flex; flex-direction:column; gap: 1rem; overflow-x:auto; }
.lab figure { margin:0; display:flex; flex-direction:column; gap:.5rem; }
.lab figcaption, .lab-tag, .lab-foot { font-family: var(--font-mono); font-size:.75rem; color:#93a59b; }
.lab-px { image-rendering: pixelated; display:block; max-width:100%; height:auto; border:1px solid #1f2d26; }
.lab-photo { width:240px; height:320px; object-fit:cover; border:1px solid #1f2d26; }
.lab-strip { display:flex; flex-wrap:wrap; gap:.5rem; align-items:flex-end; margin-bottom: .75rem; }
.lab-tag { width: 100%; }
.lab-swatches { display:flex; flex-wrap:wrap; gap: 1rem; }
.lab-swatches div { display:flex; gap:.5rem; align-items:center; font-family: var(--font-mono); font-size:.7rem; color:#93a59b; }
.lab-swatches i { width:40px; height:40px; display:block; border:1px solid #1f2d26; }
.lab-gap { width: 2rem; }
.lab-cream { background:#f3f0e8; padding: 1.5rem; display:flex; gap:2rem; align-items:flex-end; border-radius: 10px; }
.lab-cream .lab-px { border-color: transparent; }
`;
