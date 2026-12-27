"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * The PLAY button. The game (engine, art, sound, styles) is a separate chunk that is only
 * fetched when someone shows intent: hover or focus warms it, the click opens it.
 */
const loadGame = () => import("./AutomationRun");
const AutomationRun = dynamic(loadGame, {
  ssr: false,
  loading: () => (
    <div className="play-loading" role="status">
      Loading the run…
    </div>
  ),
});

export function GameLauncher() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  // Lock page scroll while the game is open; the nav above it stays usable.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { html.style.overflow = prev; };
  }, [open]);

  const close = useCallback((target?: string) => {
    document.documentElement.style.overflow = "";
    setOpen(false);
    if (target === "link") return; // a nav link was clicked: let it navigate
    if (target) {
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>(target);
        const smooth = matchMedia("(prefers-reduced-motion: no-preference)").matches;
        el?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
        el?.querySelector<HTMLElement>("h2, a, button")?.focus({ preventScroll: true });
      });
      return;
    }
    requestAnimationFrame(() => btn.current?.focus({ preventScroll: true }));
  }, []);

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="play-cta"
        onClick={() => setOpen(true)}
        onPointerEnter={() => void loadGame()}
        onFocus={() => void loadGame()}
        aria-haspopup="dialog"
      >
        <span>Play the Automation Run</span>
        <svg width="14" height="14" viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M2 0h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1z" fill="currentColor" />
        </svg>
      </button>
      {open && <AutomationRun onClose={close} />}
    </>
  );
}
