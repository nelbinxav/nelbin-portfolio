"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Game, VH, VW, type Snapshot } from "./engine";
import { BOSS, GAME_NOTE, LEVELS } from "./levels";
import { PixelIcon, PixelText } from "./pixel";
import "./game.css";

/**
 * Nelbin: The Automation Run. The playable game, loaded only when a visitor starts it
 * (see GameLauncher). It sits under the site nav, so the portfolio stays one click away.
 *
 * React owns the menus and controls; engine.ts owns the canvas. Everything is torn down
 * on close: the animation frame, listeners, the AudioContext and the cached scenes.
 */
export default function AutomationRun({ onClose }: { onClose: (target?: string) => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [size, setSize] = useState({ w: VW * 2, h: VH * 2 });
  const [touch, setTouch] = useState(false);
  const [announce, setAnnounce] = useState("");

  // Engine lifecycle.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rm = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(pointer: coarse)");
    setTouch(coarse.matches);
    const game = new Game(canvas, { reducedMotion: rm.matches, touch: coarse.matches, onChange: setSnap });
    gameRef.current = game;
    const onRm = () => game.setReducedMotion(rm.matches);
    const onCoarse = () => { setTouch(coarse.matches); game.setTouch(coarse.matches); };
    rm.addEventListener("change", onRm);
    coarse.addEventListener("change", onCoarse);
    return () => {
      rm.removeEventListener("change", onRm);
      coarse.removeEventListener("change", onCoarse);
      game.destroy();
      gameRef.current = null;
    };
  }, []);

  // Fit the 384 × 216 canvas into the stage: whole-number scaling when there is room, so pixels stay square.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      let s = Math.min(r.width / VW, r.height / VH);
      if (s >= 2) s = Math.floor(s);
      s = Math.max(s, 0.5);
      setSize({ w: Math.round(VW * s), h: Math.round(VH * s) });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Screen-reader announcements for the moments that matter.
  const screen = snap?.screen;
  useEffect(() => {
    if (!snap) return;
    const lvl = LEVELS[snap.level];
    const text: Partial<Record<Snapshot["screen"], string>> = {
      intro: lvl ? `World ${lvl.world}: ${lvl.name}.` : "",
      levelComplete: lvl ? `World ${lvl.world} complete. Score ${snap.score}.` : "",
      bossIntro: "Final challenge: the manual workflow.",
      gameover: `Workflow interrupted. Score ${snap.score}.`,
      victory: `Systems online. Manual work eliminated. Score ${snap.score}.`,
      paused: "Paused.",
    };
    setAnnounce(text[snap.screen] ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  // Keyboard.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (!g) return;
      const playing = g.screen === "playing";
      switch (e.code) {
        case "Space": case "ArrowUp": case "KeyW":
          if (playing) { e.preventDefault(); g.input("jump", true); }
          break;
        case "ArrowDown": case "KeyS":
          if (playing) { e.preventDefault(); g.input("down", true); }
          break;
        case "KeyE": case "Enter": case "ShiftLeft": case "ShiftRight":
          if (playing) { e.preventDefault(); g.input("action", true); }
          break;
        case "KeyP":
          g.togglePause();
          break;
        case "Escape":
          if (g.screen === "playing" || g.screen === "paused") g.togglePause();
          else if (g.screen === "title" || g.screen === "gameover" || g.screen === "victory") onClose();
          break;
        case "KeyM":
          g.setMuted(!g.sound.muted);
          break;
        case "KeyR":
          if (g.screen === "gameover" || g.screen === "victory" || g.screen === "paused") g.startStory();
          break;
      }
    };
    const up = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (!g) return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") g.input("jump", false);
      if (e.code === "ArrowDown" || e.code === "KeyS") g.input("down", false);
    };
    const hidden = () => { if (document.hidden) gameRef.current?.pause(); };
    const blur = () => gameRef.current?.pause();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("blur", blur);
    };
  }, [onClose]);

  // Any link outside the game (the site nav, the mobile menu) closes it, then navigates normally.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (a && rootRef.current && !rootRef.current.contains(a)) onClose("link");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [onClose]);

  // Focus the dialog on open, so keys work at once.
  useEffect(() => { rootRef.current?.focus({ preventScroll: true }); }, []);

  const g = () => gameRef.current;
  const press = (name: "jump" | "down" | "action") => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); g()?.input(name, true); },
    onPointerUp: () => g()?.input(name, false),
    onPointerCancel: () => g()?.input(name, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  const s = snap;
  const lvl = s ? LEVELS[s.level] : undefined;
  const playingOrPaused = s?.screen === "playing" || s?.screen === "paused";
  const go = useCallback((target: string) => onClose(target), [onClose]);

  return (
    <div ref={rootRef} className="ar-root" role="dialog" aria-label="Nelbin: The Automation Run, a mini-game" tabIndex={-1} data-lenis-prevent>
      <div className="ar-bar">
        <button type="button" className="ar-btn ar-btn-ghost" onClick={() => onClose()}>
          <span aria-hidden="true">←</span> Back to portfolio
        </button>
        <PixelText text="THE AUTOMATION RUN" size={2} color="#f3f0e8" className="ar-bar-title" />
        <div className="ar-bar-tools">
          <button type="button" className="ar-btn ar-btn-ghost" aria-pressed={!s?.muted} onClick={() => g()?.setMuted(!g()?.sound.muted)}>
            {s?.muted ? "Sound off" : "Sound on"}
          </button>
          <button type="button" className="ar-btn ar-btn-ghost" disabled={!playingOrPaused} onClick={() => g()?.togglePause()}>
            {s?.screen === "paused" ? "Resume" : "Pause"}
          </button>
        </div>
      </div>

      <div ref={stageRef} className="ar-stage">
        <canvas
          ref={canvasRef}
          width={VW}
          height={VH}
          className="ar-canvas"
          style={{ width: size.w, height: size.h }}
          aria-label="Game screen. Nelbin runs through the world; jump over broken processes and collect system modules."
          role="img"
          onPointerDown={(e) => { if (s?.screen === "playing") { e.preventDefault(); g()?.input("jump", true); } }}
          onPointerUp={() => g()?.input("jump", false)}
        />

        {s && s.screen !== "playing" && (
          <div className="ar-overlay" data-screen={s.screen}>
            <div className="ar-panel">
              {s.screen === "title" && (
                <>
                  <p className="ar-kicker">Nelbin Joseph presents</p>
                  <PixelText as="h2" text="THE AUTOMATION RUN" size={6} color="#ff5b1f" className="ar-logo" />
                  <p className="ar-lede">
                    Four worlds of real automation work: growth, webinars, data and infrastructure. Collect the system modules, dodge the broken processes, then connect everything to beat the manual workflow.
                  </p>
                  <div className="ar-actions">
                    <button type="button" className="ar-btn ar-btn-primary" autoFocus onClick={() => g()?.startStory()}>Start the run</button>
                    {s.endlessUnlocked && (
                      <button type="button" className="ar-btn ar-btn-secondary" onClick={() => g()?.startEndless()}>Endless run</button>
                    )}
                  </div>
                  <Controls touch={touch} />
                  {(s.best > 0 || s.endlessBest > 0) && (
                    <p className="ar-meta">Best: {s.best.toLocaleString()}{s.endlessUnlocked ? ` · Endless best: ${s.endlessBest.toLocaleString()}` : ""}</p>
                  )}
                </>
              )}

              {s.screen === "intro" && lvl && (
                <>
                  <p className="ar-kicker">World {lvl.world} of {LEVELS.length}</p>
                  <h2 className="ar-h">{lvl.name}</h2>
                  <p className="ar-lede">{lvl.blurb}</p>
                  <ul className="ar-how">{lvl.how.map((h) => <li key={h}>{h}</li>)}</ul>
                  <ModuleChips ids={lvl.modules.map((m) => m.id)} have={s.modules} worlds={[lvl.world - 1]} />
                  {lvl.fact && (
                    <p className="ar-fact">
                      <span className="ar-fact-v">{lvl.fact.value}</span>
                      <span>{lvl.fact.label}<br /><span className="ar-fact-s">Real work: {lvl.fact.scope}</span></span>
                    </p>
                  )}
                  <div className="ar-actions">
                    <button type="button" className="ar-btn ar-btn-primary" autoFocus onClick={() => g()?.begin()}>Start world {lvl.world}</button>
                  </div>
                </>
              )}

              {s.screen === "paused" && (
                <>
                  <h2 className="ar-h">Paused</h2>
                  <p className="ar-lede">Your workflow is waiting.</p>
                  <div className="ar-actions">
                    <button type="button" className="ar-btn ar-btn-primary" autoFocus onClick={() => g()?.resume()}>Resume</button>
                    <button type="button" className="ar-btn ar-btn-secondary" onClick={() => g()?.startStory()}>Restart the run</button>
                    <button type="button" className="ar-btn ar-btn-secondary" onClick={() => onClose()}>Back to portfolio</button>
                  </div>
                  <Controls touch={touch} />
                </>
              )}

              {s.screen === "levelComplete" && lvl && (
                <>
                  <p className="ar-kicker">World {lvl.world} complete</p>
                  <h2 className="ar-h">{lvl.name}: connected</h2>
                  <ModuleChips ids={lvl.modules.map((m) => m.id)} have={s.modules} worlds={[lvl.world - 1]} />
                  <dl className="ar-stats">
                    <Stat k={lvl.pickupName} v={s.levelStats.pickups} />
                    {lvl.id === "growth" && <Stat k="Duplicates picked up" v={s.levelStats.dupes} />}
                    {lvl.id === "webinar" && <Stat k="Reminders sent" v={s.levelStats.reminders} />}
                    {lvl.id === "data" && <Stat k="Dirty records cleaned" v={s.levelStats.cleaned} />}
                    {lvl.id === "infra" && <Stat k="Drafts approved" v={s.levelStats.approvals} />}
                    <Stat k="Checkpoints" v={s.levelStats.checkpoints} />
                    <Stat k="Score" v={s.score} />
                  </dl>
                  <div className="ar-actions">
                    <button type="button" className="ar-btn ar-btn-primary" autoFocus onClick={() => g()?.nextLevel()}>
                      {s.level < LEVELS.length - 1 ? `Next: ${LEVELS[s.level + 1].name}` : "Final challenge"}
                    </button>
                  </div>
                </>
              )}

              {s.screen === "bossIntro" && (
                <>
                  <p className="ar-kicker">Final challenge</p>
                  <PixelText as="h2" text={BOSS.name} size={4} color="#ff5b1f" className="ar-logo" />
                  <p className="ar-lede">{BOSS.blurb}</p>
                  <ul className="ar-how">
                    <li>Jump the copy-paste, the URGENT emails and the falling to-dos</li>
                    <li>Touch each green connector to plug in a system you built</li>
                    <li>Connect all four to shut the manual workflow down</li>
                  </ul>
                  <ModuleChips ids={LEVELS.flatMap((l) => l.modules.map((m) => m.id))} have={s.modules} worlds={[0, 1, 2, 3]} compact />
                  <div className="ar-actions">
                    <button type="button" className="ar-btn ar-btn-primary" autoFocus onClick={() => g()?.begin()}>Connect the systems</button>
                  </div>
                </>
              )}

              {s.screen === "gameover" && (
                <>
                  <p className="ar-kicker">{s.mode === "endless" ? `${s.distance.toLocaleString()} m` : lvl ? `World ${lvl.world} · ${lvl.name}` : "Final challenge"}</p>
                  <h2 className="ar-h">Workflow interrupted</h2>
                  <p className="ar-lede">The manual process got in the way. Every system breaks the first time. That&apos;s what testing is for.</p>
                  <Score s={s} />
                  <div className="ar-actions">
                    {s.mode === "story" ? (
                      <>
                        <button type="button" className="ar-btn ar-btn-primary" autoFocus onClick={() => g()?.continueFromCheckpoint()}>
                          {s.checkpointStage ? `Continue from ${s.checkpointStage.toLowerCase()}` : "Retry this world"}
                        </button>
                        <button type="button" className="ar-btn ar-btn-secondary" onClick={() => g()?.startStory()}>Restart the run</button>
                      </>
                    ) : (
                      <button type="button" className="ar-btn ar-btn-primary" autoFocus onClick={() => g()?.startEndless()}>Run again</button>
                    )}
                    <button type="button" className="ar-btn ar-btn-secondary" onClick={() => onClose()}>Back to portfolio</button>
                  </div>
                  {s.mode === "story" && s.checkpointStage && <p className="ar-meta">Continuing restores your lives and the score you had at the checkpoint.</p>}
                </>
              )}

              {s.screen === "victory" && (
                <>
                  <PixelText as="h2" text="SYSTEMS ONLINE." size={5} color="#f3f0e8" className="ar-logo" />
                  <PixelText as="p" text="MANUAL WORK ELIMINATED." size={4} color="#ff5b1f" className="ar-logo ar-logo-sub" />
                  <p className="ar-lede">
                    You connected growth, webinar automation, data processing and infrastructure into one system. That&apos;s the work behind the game.
                  </p>
                  <Score s={s} />
                  <div className="ar-actions">
                    <button type="button" className="ar-btn ar-btn-primary" autoFocus onClick={() => go("#work")}>Explore my work</button>
                    <button type="button" className="ar-btn ar-btn-secondary" onClick={() => go("#contact")}>Let&apos;s build something</button>
                  </div>
                  <div className="ar-actions ar-actions-quiet">
                    <button type="button" className="ar-link" onClick={() => g()?.startStory()}>Play again</button>
                    <button type="button" className="ar-link" onClick={() => g()?.startEndless()}>Endless run (unlocked)</button>
                  </div>
                  <p className="ar-meta">{GAME_NOTE}</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {touch && (
        <div className="ar-touch" data-active={s?.screen === "playing"}>
          <button type="button" className="ar-pad ar-pad-sm" aria-label="Drop faster" {...press("down")}>↓</button>
          {s?.mode === "story" && s.level === 3 && (
            <button type="button" className="ar-pad ar-pad-approve" {...press("action")}>Approve</button>
          )}
          <button type="button" className="ar-pad ar-pad-jump" aria-label="Jump" {...press("jump")}>Jump</button>
        </div>
      )}

      <p className="ar-keys" aria-hidden={touch}>
        Space or ↑ jump (hold for higher) · ↓ drop faster · E approve · P pause · M sound · Esc menu
      </p>
      <div className="sr-only" aria-live="polite">{announce}</div>
    </div>
  );
}

function Controls({ touch }: { touch: boolean }) {
  return (
    <ul className="ar-controls">
      {touch ? (
        <>
          <li><kbd>Jump</kbd> or tap the screen. Hold for a higher jump</li>
          <li><kbd>↓</kbd> drop faster · <kbd>Approve</kbd> appears in world 4</li>
        </>
      ) : (
        <>
          <li><kbd>Space</kbd> <kbd>↑</kbd> jump. Hold for higher</li>
          <li><kbd>↓</kbd> drop faster · <kbd>E</kbd> approve</li>
          <li><kbd>P</kbd> pause · <kbd>M</kbd> sound</li>
        </>
      )}
    </ul>
  );
}

function ModuleChips({ ids, have, worlds, compact }: { ids: string[]; have: string[]; worlds: number[]; compact?: boolean }) {
  const mods = worlds.flatMap((w) => LEVELS[w].modules).filter((m) => ids.includes(m.id));
  return (
    <ul className="ar-chips" data-compact={compact}>
      {mods.map((m) => (
        <li key={m.id} data-have={have.includes(m.id)}>
          <PixelIcon id={m.icon} size={2} />
          <span>{m.label}</span>
        </li>
      ))}
    </ul>
  );
}

function Stat({ k, v }: { k: string; v: number }) {
  return (
    <div>
      <dt>{k}</dt>
      <dd>{v.toLocaleString()}</dd>
    </div>
  );
}

function Score({ s }: { s: Snapshot }) {
  const best = s.mode === "endless" ? s.endlessBest : s.best;
  return (
    <dl className="ar-stats">
      <Stat k="Score" v={s.score} />
      <Stat k={s.mode === "endless" ? "Endless best" : "Best"} v={best} />
      {s.newBest && <div className="ar-newbest"><dt className="sr-only">Result</dt><dd>New best</dd></div>}
    </dl>
  );
}
