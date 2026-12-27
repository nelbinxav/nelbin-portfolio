"use client";

import { useEffect, useRef, useState } from "react";
import { createRun, type Mode, type Run } from "./engine";

const KEY = "coffee-run-best";
const jumpKeys = ["Space", "ArrowUp", "KeyW"];

/** The game sits in the page like the other papers. Nothing is stored except the best distance, in this browser. */
export function CoffeeRun() {
  const cv = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), metres = useRef<HTMLSpanElement>(null), main = useRef<HTMLButtonElement>(null);
  const game = useRef<Run | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [best, setBest] = useState(0);
  const [end, setEnd] = useState<{ n: number; record: boolean } | null>(null);

  useEffect(() => {
    let top = 0;
    try { top = Number(localStorage.getItem(KEY)) || 0; } catch { /* storage is off: the game still works */ }
    setBest(top);
    const g = createRun(cv.current!, {
      metres: (n) => { if (metres.current) metres.current.textContent = `${n} m`; },
      change: setMode,
      end: (n) => {
        setEnd({ n, record: n > top });
        if (n > top) { top = n; setBest(n); try { localStorage.setItem(KEY, String(n)); } catch { /* as above */ } }
      },
    });
    game.current = g;
    const down = (e: KeyboardEvent) => {
      if (g.mode() !== "run") return;
      if (jumpKeys.includes(e.code)) { e.preventDefault(); if (!e.repeat) g.press(); }
      else if (e.code === "Escape" || e.code === "KeyP") g.pause();
    };
    const up = (e: KeyboardEvent) => { if (jumpKeys.includes(e.code)) g.release(); };
    const hide = () => { if (document.hidden) g.pause(); };
    const pause = () => g.pause(), release = () => g.release();
    addEventListener("keydown", down); addEventListener("keyup", up); addEventListener("blur", pause);
    addEventListener("pointerup", release); addEventListener("pointercancel", release);
    document.addEventListener("visibilitychange", hide);
    return () => {
      g.destroy();
      removeEventListener("keydown", down); removeEventListener("keyup", up); removeEventListener("blur", pause);
      removeEventListener("pointerup", release); removeEventListener("pointercancel", release);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  // After a fall the button waits a moment, so a last tap or a held key doesn't start a new run by accident.
  const [ready, setReady] = useState(true);
  useEffect(() => {
    if (mode === "paused") { main.current?.focus({ preventScroll: true }); return; }
    if (mode !== "over") return;
    setReady(false);
    const id = setTimeout(() => { setReady(true); requestAnimationFrame(() => main.current?.focus({ preventScroll: true })); }, 550);
    return () => clearTimeout(id);
  }, [mode]);

  const go = () => {
    stage.current?.focus({ preventScroll: true });
    if (mode === "paused") game.current?.resume(); else { setEnd(null); game.current?.start(); }
  };

  return (
    <div
      ref={stage} className="run" data-mode={mode} tabIndex={-1} role="group" aria-label="Coffee run, a small game"
      onPointerDown={(e) => { if (mode === "run" && e.button === 0 && !(e.target as HTMLElement).closest("button")) game.current?.press(); }}
      onContextMenu={(e) => { if (mode === "run") e.preventDefault(); }}
    >
      <canvas ref={cv} aria-hidden="true" />
      <p className="run-score" aria-hidden="true" hidden={mode === "idle"}><span ref={metres}>0 m</span>{best ? <small>Best {best} m</small> : null}</p>
      {mode === "run" ? <button type="button" className="btn run-pause" onClick={() => game.current?.pause()}>Pause</button> : (
        <div className="run-card">
          <p aria-live="polite">{mode === "over" && end ? <><strong>{end.n} m</strong>{end.record ? "Your best run so far" : "The tray is empty"}</> : mode === "paused" ? <strong>Paused</strong> : null}</p>
          <button ref={main} type="button" className="btn btn-primary" onClick={go} disabled={!ready}>{mode === "paused" ? "Keep running" : mode === "over" ? "Run again" : "Start running"}</button>
        </div>
      )}
    </div>
  );
}
