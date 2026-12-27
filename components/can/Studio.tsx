"use client";

import { useEffect, useRef, useState } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** The same papers the six sections stand on. Grey is the photo's own backdrop. */
const papers = [
  { id: "grey", name: "Grey" }, { id: "blue", name: "Blue" }, { id: "ochre", name: "Ochre" },
  { id: "sage", name: "Sage" }, { id: "clay", name: "Clay" }, { id: "iris", name: "Iris" },
];

/**
 * The first screen as a working photo studio. A lamp follows the pointer and lights the backdrop behind Nelbin, never the face.
 * Choosing a paper pulls a roll down between the backdrop and the person. The photo itself is not altered.
 */
export function Studio({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [paper, setPaper] = useState("grey");
  const [under, setUnder] = useState<string | null>(null); // the roll that hangs behind the one coming down
  const [ready, setReady] = useState(false);

  // The extra layers load after the photo, so they never slow the first view.
  useEffect(() => {
    let on = true;
    Promise.all(["person", "shade"].map((f) => { const i = new Image(); i.src = `${BASE}/photos/${f}.webp`; return i.decode(); })).then(() => on && setReady(true), () => {});
    return () => { on = false; };
  }, []);

  useEffect(() => {
    const el = root.current!;
    if (!ready || !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let raf = 0, x = 0, y = 0, tx = 0, ty = 0, begun = false;
    const tick = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      el.style.setProperty("--x", `${x.toFixed(1)}px`); el.style.setProperty("--y", `${y.toFixed(1)}px`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      tx = e.clientX - b.left; ty = e.clientY - b.top;
      if (!begun) { x = tx; y = ty; begun = true; }
      el.dataset.lamp = "on";
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { el.dataset.lamp = "off"; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [ready]);

  const choose = (id: string) => { if (id !== paper) { setUnder(paper); setPaper(id); } };

  return (
    <div ref={root} className="studio-in" data-paper={paper}>
      {children}
      {ready ? (
        <>
          {under && under !== "grey" ? <span key={`u-${under}-${paper}`} className="roll" data-color={under} data-state={paper === "grey" ? "up" : "hang"} aria-hidden="true" /> : null}
          {paper !== "grey" ? <span key={paper} className="roll" data-color={paper} data-state="down" aria-hidden="true" /> : null}
          <span className="lamp" aria-hidden="true" />
          {/* eslint-disable @next/next/no-img-element -- static export */}
          <img className="studio-layer studio-shade" src={`${BASE}/photos/shade.webp`} alt="" />
          <img className="studio-layer" src={`${BASE}/photos/person.webp`} alt="" />
          {/* eslint-enable @next/next/no-img-element */}
          <div className="papers" role="group" aria-label="Change the backdrop behind Nelbin">
            <span aria-hidden="true">Backdrop</span>
            {papers.map((p) => <button key={p.id} type="button" data-color={p.id} aria-label={p.name} aria-pressed={p.id === paper} onClick={() => choose(p.id)} />)}
          </div>
        </>
      ) : null}
    </div>
  );
}
