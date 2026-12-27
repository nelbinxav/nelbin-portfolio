import { ANIMS, FRAME_H, FRAME_W, paintGrid, type AnimName } from "./sprites";
import { BOSS, LEVELS, type LevelDef, type Pattern, type ThemeId } from "./levels";
import { drawText, textWidth } from "./font";
import { C, ICONS, PICKUPS, drawGrid, drawMask } from "./art";
import { GROUND, VH, VW, drawBackground, getTheme, clearThemes } from "./scenes";
import { Sound, type Sfx } from "./audio";

/**
 * Nelbin: The Automation Run. A fixed-timestep canvas engine with no dependencies.
 *
 * The world scrolls left under a runner fixed at PX. Entities carry screen-space x.
 * React owns the menus (title, intro cards, pause, game over, victory); the engine owns
 * the canvas (world, character, in-game HUD) and reports screen changes through onChange.
 */
export { VW, VH };

export type Screen = "title" | "intro" | "playing" | "paused" | "levelComplete" | "bossIntro" | "gameover" | "victory";
export type RunMode = "story" | "endless";

export interface LevelStats { pickups: number; dupes: number; cleaned: number; reminders: number; checkpoints: number; approvals: number }
export interface Snapshot {
  screen: Screen;
  mode: RunMode;
  /** 0–3 for the worlds, 4 for the final challenge. */
  level: number;
  score: number;
  lives: number;
  best: number;
  endlessBest: number;
  endlessUnlocked: boolean;
  modules: string[];
  levelStats: LevelStats;
  distance: number;
  newBest: boolean;
  muted: boolean;
  checkpointStage: string | null;
}

const PX = 72;
const GRAV = 1500;
const JUMP_V = 440;
const CUT_V = 280;
const STEP = 1 / 120;
const STORE = { best: "nelbin-run-best", endless: "nelbin-run-endless-best", unlocked: "nelbin-run-endless-unlocked", muted: "nelbin-run-muted" };

type Kind =
  | "hazard" | "tall" | "flyer" | "pickup" | "dupe" | "module" | "gate" | "walker" | "block" | "platform"
  | "arc" | "approval" | "finish" | "socket" | "paper" | "note" | "mail";

interface Ent {
  kind: Kind;
  x: number; y: number; w: number; h: number;
  vx: number; vy: number;
  t: number;
  label: string;
  /** module index, stage index, pickup kind… */
  ref: number;
  sub: string;
  on: boolean;
  done: boolean;
  dead: boolean;
}
interface Gap { x: number; w: number }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; grav: number }
interface Floater { text: string; x: number; y: number; life: number; color: string }
interface ScheduledEvent { at: number; type: "gate" | "module" | "approval" | "finish"; ref: number; spawned: boolean }

const STAGE_LEN_PAD = 260;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const overlap = (ax: number, aw: number, bx: number, bw: number) => ax < bx + bw && ax + aw > bx;
const pad = (n: number, l = 6) => String(Math.max(0, Math.floor(n))).padStart(l, "0");

function store(key: string, value?: string): string | null {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/* ======================================================================== */

export class Game {
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private last = 0;
  private acc = 0;
  private frames = new Map<AnimName, HTMLCanvasElement[]>();
  private headIcon!: HTMLCanvasElement;
  readonly sound = new Sound();

  // run state
  screen: Screen = "title";
  mode: RunMode = "story";
  level = 0;
  private theme: ThemeId = "city";
  score = 0;
  lives = 3;
  best = 0;
  endlessBest = 0;
  endlessUnlocked = false;
  private newBest = false;
  modules: string[] = [];
  private levelStats: LevelStats = this.freshStats();
  private distance = 0;
  private offset = 0;
  private speed = 0;
  private time = 0;
  private stage = 0;
  private dirty = 0;
  private streak = 0;
  private carry = 0;
  private spawnAt = 0;
  private events: ScheduledEvent[] = [];
  private missed: number[] = [];
  private ents: Ent[] = [];
  private gaps: Gap[] = [];
  private parts: Particle[] = [];
  private floaters: Floater[] = [];
  private banner: { text: string; sub: string; t: number; color: string } | null = null;
  private shake = 0;
  private flash = 0;
  private checkpoint: { level: number; stage: number; score: number; modules: string[]; at: number } | null = null;
  private prompt = "";
  private screenT = 0;

  // player
  private p = { y: GROUND, vy: 0, ground: true, coyote: 0, buffer: 0, held: false, down: false, action: 0, inv: 0, shield: false, hurtT: 0, landT: 0, collectT: 0, run: 0, dead: false, deadT: 0, onPlat: null as Ent | null, airT: 0 };

  // boss
  private boss = { hp: 4, x: 300, t: 0, attackT: 2, socketT: 3, flashT: 0, connected: 0, defeated: false, defeatT: 0, beamT: 0 };

  private opts: { reducedMotion: boolean; touch: boolean; onChange: (s: Snapshot) => void };

  constructor(canvas: HTMLCanvasElement, opts: { reducedMotion: boolean; touch: boolean; onChange: (s: Snapshot) => void }) {
    this.opts = opts;
    this.ctx = canvas.getContext("2d")!;
    this.ctx.imageSmoothingEnabled = false;
    this.buildFrames();
    this.best = Number(store(STORE.best) ?? 0) || 0;
    this.endlessBest = Number(store(STORE.endless) ?? 0) || 0;
    this.endlessUnlocked = store(STORE.unlocked) === "1";
    this.sound.muted = store(STORE.muted) === "1";
    this.raf = requestAnimationFrame(this.loop);
    this.emit();
  }

  /* ------------------------------------------------------------- public -- */

  setTouch(touch: boolean) { this.opts.touch = touch; }
  setReducedMotion(r: boolean) { this.opts.reducedMotion = r; }

  startStory() {
    this.mode = "story";
    this.score = 0;
    this.lives = 3;
    this.modules = [];
    this.checkpoint = null;
    this.newBest = false;
    this.loadLevel(0);
    this.setScreen("intro");
  }

  startEndless() {
    this.mode = "endless";
    this.score = 0;
    this.lives = 3;
    this.modules = [];
    this.checkpoint = null;
    this.newBest = false;
    this.loadLevel(0);
    this.setScreen("playing");
    this.showBanner("ENDLESS RUN", "ALL FOUR WORLDS · HOW FAR CAN YOU GO?", C.orange);
  }

  /** From the intro card or boss intro into play. */
  begin() {
    if (this.screen === "intro" || this.screen === "bossIntro") {
      this.setScreen("playing");
      this.sfx("select");
    }
  }

  nextLevel() {
    if (this.screen !== "levelComplete") return;
    if (this.level >= LEVELS.length - 1) {
      this.loadLevel(4);
      this.setScreen("bossIntro");
    } else {
      this.loadLevel(this.level + 1);
      this.setScreen("intro");
    }
  }

  continueFromCheckpoint() {
    const cp = this.checkpoint;
    this.lives = 3;
    this.newBest = false;
    if (!cp) { this.loadLevel(this.level); this.setScreen(this.level === 4 ? "bossIntro" : "intro"); return; }
    this.score = cp.score;
    this.modules = cp.modules.slice();
    this.loadLevel(cp.level, cp.stage);
    this.setScreen("playing");
    const def = LEVELS[cp.level];
    this.showBanner("CHECKPOINT", def ? def.stages[cp.stage] : "FINAL CHALLENGE", C.mint);
  }

  pause() { if (this.screen === "playing") { this.setScreen("paused"); this.releaseInput(); } }
  resume() { if (this.screen === "paused") { this.setScreen("playing"); this.last = 0; } }
  togglePause() { if (this.screen === "playing") this.pause(); else if (this.screen === "paused") this.resume(); }

  toTitle() {
    this.mode = "story";
    this.loadLevel(0);
    this.setScreen("title");
  }

  setMuted(m: boolean) {
    this.sound.muted = m;
    store(STORE.muted, m ? "1" : "0");
    this.emit();
  }

  /** Input from keyboard or touch. */
  input(name: "jump" | "down" | "action", down: boolean) {
    const p = this.p;
    if (name === "jump") {
      if (down && !p.held) p.buffer = 0.13;
      p.held = down;
    } else if (name === "down") p.down = down;
    else if (name === "action" && down) p.action = 0.25;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.sound.destroy();
    this.ents = [];
    this.parts = [];
    clearThemes();
  }

  /* ------------------------------------------------------------ helpers -- */

  private freshStats(): LevelStats { return { pickups: 0, dupes: 0, cleaned: 0, reminders: 0, checkpoints: 0, approvals: 0 }; }
  private get def(): LevelDef | null { return this.level < LEVELS.length ? LEVELS[this.level] : null; }
  private sfx(s: Sfx) { this.sound.play(s); }
  private releaseInput() { this.p.held = false; this.p.down = false; }

  private setScreen(s: Screen) {
    this.screen = s;
    this.screenT = 0;
    this.emit();
  }

  private emit() {
    this.opts.onChange({
      screen: this.screen, mode: this.mode, level: this.level, score: this.score, lives: this.lives,
      best: this.best, endlessBest: this.endlessBest, endlessUnlocked: this.endlessUnlocked,
      modules: this.modules.slice(), levelStats: { ...this.levelStats }, distance: Math.floor(this.distance / 10),
      newBest: this.newBest, muted: this.sound.muted,
      checkpointStage: this.checkpoint ? (LEVELS[this.checkpoint.level]?.stages[this.checkpoint.stage] ?? "FINAL CHALLENGE") : null,
    });
  }

  private saveBest() {
    if (this.mode === "endless") {
      if (this.score > this.endlessBest) { this.endlessBest = this.score; this.newBest = true; store(STORE.endless, String(this.score)); }
    } else if (this.score > this.best) {
      this.best = this.score; this.newBest = true; store(STORE.best, String(this.score));
    }
  }

  private buildFrames() {
    for (const name of Object.keys(ANIMS) as AnimName[]) {
      this.frames.set(name, ANIMS[name].map((grid) => {
        const c = document.createElement("canvas");
        c.width = FRAME_W; c.height = FRAME_H;
        const x = c.getContext("2d")!;
        paintGrid((px, py, col) => { x.fillStyle = col; x.fillRect(px, py, 1, 1); }, grid);
        return c;
      }));
    }
    // Lives icon: the head from the idle frame.
    const h = document.createElement("canvas");
    h.width = 15; h.height = 16;
    h.getContext("2d")!.drawImage(this.frames.get("idle")![0], 5, 1, 15, 16, 0, 0, 15, 16);
    this.headIcon = h;
  }

  /* -------------------------------------------------------- level setup -- */

  private loadLevel(index: number, fromStage = 0) {
    this.level = index;
    this.ents = [];
    this.gaps = [];
    this.parts = [];
    this.floaters = [];
    this.banner = null;
    this.missed = [];
    this.dirty = 0;
    this.streak = 0;
    this.prompt = "";
    this.levelStats = this.freshStats();
    this.p = { ...this.p, y: GROUND, vy: 0, ground: true, coyote: 0, buffer: 0, held: false, down: false, action: 0, inv: 0, shield: false, hurtT: 0, landT: 0, collectT: 0, dead: false, deadT: 0, onPlat: null, airT: 0 };
    this.boss = { hp: 4, x: 300, t: 0, attackT: 2.4, socketT: 3.2, flashT: 0, connected: 0, defeated: false, defeatT: 0, beamT: 0 };

    const def = index < LEVELS.length ? LEVELS[index] : null;
    this.theme = def ? def.theme : "boss";
    this.events = [];
    this.stage = fromStage;
    if (def && this.mode === "story") {
      const span = def.length - STAGE_LEN_PAD;
      def.stages.forEach((_, i) => this.events.push({ at: STAGE_LEN_PAD + (i * span) / def.stages.length - 60, type: "gate", ref: i, spawned: false }));
      def.modules.forEach((_, j) => this.events.push({ at: STAGE_LEN_PAD + ((j + 0.55) * span) / def.modules.length, type: "module", ref: j, spawned: false }));
      if (def.id === "infra") {
        const i = def.stages.indexOf("APPROVAL");
        this.events.push({ at: STAGE_LEN_PAD + ((i + 0.45) * span) / def.stages.length, type: "approval", ref: 0, spawned: false });
      }
      this.events.push({ at: def.length, type: "finish", ref: 0, spawned: false });
      this.events.sort((a, b) => a.at - b.at);
    }
    // Resume at a checkpoint: skip everything before that stage's gate.
    this.distance = 0;
    if (def && fromStage > 0) {
      const gate = this.events.find((e) => e.type === "gate" && e.ref === fromStage);
      if (gate) {
        this.distance = gate.at + 40;
        for (const e of this.events) {
          if (e.at < this.distance) {
            e.spawned = true;
            if (e.type === "module" && !this.modules.includes(def.modules[e.ref].id)) this.missed.push(e.ref);
          }
        }
      }
    }
    if (def && this.mode === "story") for (const m of def.modules) if (this.modules.includes(m.id)) this.events.forEach((e) => { if (e.type === "module" && def.modules[e.ref].id === m.id) e.spawned = true; });
    this.offset = this.distance;
    this.spawnAt = this.distance + 140;
    this.speed = 0;
  }

  /* --------------------------------------------------------------- loop -- */

  private loop = (t: number) => {
    if (!this.raf) return;
    const dt = this.last ? Math.min((t - this.last) / 1000, 0.1) : STEP;
    this.last = t;
    this.acc += dt;
    while (this.acc >= STEP) { this.update(STEP); this.acc -= STEP; }
    this.render();
    this.raf = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    this.time += dt;
    this.screenT += dt;
    if (this.banner) { this.banner.t -= dt; if (this.banner.t <= 0) this.banner = null; }
    this.shake = Math.max(0, this.shake - dt);
    this.flash = Math.max(0, this.flash - dt);
    this.updateParticles(dt);

    if (this.screen === "paused") return;
    if (this.screen !== "playing") {
      // Ambient: the title screen jogs gently, menus hold still with the character idling.
      const target = this.screen === "title" ? 70 : 0;
      this.speed = lerp(this.speed, target, 0.05);
      this.offset += this.speed * dt;
      this.p.run += dt * this.speed / 14;
      this.p.collectT = Math.max(0, this.p.collectT - dt);
      return;
    }

    const def = this.def;
    const p = this.p;

    // speed
    let target: number;
    if (this.mode === "endless") target = Math.min(150 + this.distance / 55, 290);
    else if (def) target = lerp(def.speed[0], def.speed[1], clamp(this.distance / def.length, 0, 1));
    else target = this.boss.defeated ? 0 : 150 + (4 - this.boss.hp) * 10;
    if (p.dead) target = 0;
    this.speed = lerp(this.speed, target, p.dead || this.boss.defeated ? 0.04 : 0.02);
    const move = this.speed * dt;
    this.distance += move;
    this.offset += move;
    p.run += dt * this.speed / 14;
    if (this.mode === "endless" && !p.dead) {
      // Endless scores distance too: one point per 10px run.
      this.carry += move / 10;
      const whole = Math.floor(this.carry);
      this.score += whole;
      this.carry -= whole;
    }

    if (p.dead) {
      p.deadT += dt;
      p.vy += GRAV * dt;
      p.y = Math.min(GROUND, p.y + p.vy * dt);
      if (p.deadT > 1.9) { this.saveBest(); this.setScreen("gameover"); }
      return;
    }

    this.updatePlayer(dt);
    this.updateWorld(dt, move);
    if (this.level === 4 && this.mode === "story") this.updateBoss(dt);
    else this.spawn();
  }

  /* ------------------------------------------------------------- player -- */

  private updatePlayer(dt: number) {
    const p = this.p;
    p.buffer -= dt; p.coyote -= dt; p.action -= dt;
    p.inv = Math.max(0, p.inv - dt); p.hurtT = Math.max(0, p.hurtT - dt);
    p.landT = Math.max(0, p.landT - dt); p.collectT = Math.max(0, p.collectT - dt);
    if (p.ground) p.coyote = 0.09;

    if (p.buffer > 0 && p.coyote > 0 && !this.boss.defeated) {
      p.vy = -JUMP_V; p.ground = false; p.onPlat = null; p.coyote = 0; p.buffer = 0; p.airT = 0;
      this.sfx("jump");
    }
    if (!p.held && p.vy < -CUT_V) p.vy = -CUT_V;

    const prevY = p.y;
    if (!p.ground) {
      p.airT += dt;
      const g = GRAV * (p.vy > 0 ? 1.2 : 1) * (p.down ? 2.4 : 1);
      p.vy = Math.min(p.vy + g * dt, 640);
      p.y += p.vy * dt;
    }

    // Bonk blocks from below (world 2 reminders).
    if (p.vy < 0) {
      for (const e of this.ents) {
        if (e.kind !== "block" || !overlap(PX - 5, 10, e.x, e.w)) continue;
        const bottom = e.y + e.h;
        if (prevY - 24 >= bottom - 1 && p.y - 24 < bottom) {
          p.y = bottom + 24; p.vy = 60;
          if (!e.on) this.activateReminder(e);
        }
      }
    }

    // Landing: platforms first, then the ground (unless over a gap).
    if (!p.ground && p.vy >= 0) {
      for (const e of this.ents) {
        if ((e.kind !== "platform" && e.kind !== "block") || !overlap(PX - 5, 10, e.x, e.w)) continue;
        if (prevY <= e.y + 1 && p.y >= e.y) { this.land(e.y, e); break; }
      }
      if (!p.ground && !this.overGap() && prevY <= GROUND + 2 && p.y >= GROUND) this.land(GROUND, null);
    }

    // Walking off a platform or onto a gap.
    if (p.ground) {
      if (p.onPlat) {
        if (!overlap(PX - 5, 10, p.onPlat.x, p.onPlat.w) || p.onPlat.dead) { p.ground = false; p.onPlat = null; }
        else p.y = p.onPlat.y;
      } else if (this.overGap()) {
        p.ground = false;
      }
    }

    if (p.y > VH + 30) this.pitFall();
  }

  private land(y: number, plat: Ent | null) {
    const p = this.p;
    if (p.vy > 260 && p.airT > 0.12) {
      p.landT = 0.1;
      this.sfx("land");
      if (!this.opts.reducedMotion) for (let i = 0; i < 4; i++) this.particle(PX + (i - 2) * 3, y, (i - 1.5) * 30, -20 - Math.random() * 20, 0.3, "#e2ddd0", 1);
    }
    p.y = y; p.vy = 0; p.ground = true; p.onPlat = plat; p.airT = 0;
  }

  private overGap() {
    return this.gaps.some((g) => PX - 3 >= g.x && PX + 3 <= g.x + g.w);
  }

  private pitFall() {
    this.sfx("fall");
    this.lives -= 1;
    this.streak = 0;
    if (this.lives <= 0) {
      this.p.y = GROUND; this.p.vy = 0;
      this.die();
      return;
    }
    // Respawn: clear the ground and hazards just ahead, drop in from above.
    this.gaps = this.gaps.filter((g) => g.x > PX + 120 || g.x + g.w < PX - 60);
    this.ents = this.ents.filter((e) => !(e.x < PX + 120 && ["hazard", "tall", "flyer", "walker", "arc", "dupe", "platform"].includes(e.kind)));
    Object.assign(this.p, { y: 30, vy: 0, ground: false, onPlat: null, inv: 2, hurtT: 0 });
    this.showBanner("MISSING FIELD", `${this.lives} ${this.lives === 1 ? "LIFE" : "LIVES"} LEFT`, C.amber);
    this.emit();
  }

  private hurt(cause: string) {
    const p = this.p;
    if (p.inv > 0 || p.dead || this.boss.defeated) return;
    if (p.shield) {
      p.shield = false; p.inv = 1;
      this.sfx("shield");
      this.float("DRY RUN CAUGHT IT", PX, p.y - 40, C.mint);
      return;
    }
    this.lives -= 1;
    this.streak = 0;
    p.inv = 1.6; p.hurtT = 0.35;
    if (!this.opts.reducedMotion) { this.shake = 0.25; this.flash = 0.08; }
    this.sfx("hit");
    this.float(cause, PX, p.y - 40, C.red);
    if (this.lives <= 0) this.die();
    this.emit();
  }

  private die() {
    this.p.dead = true;
    this.p.deadT = 0;
    this.p.vy = -200;
    this.sfx("gameover");
  }

  /* ------------------------------------------------------------- world -- */

  private updateWorld(dt: number, move: number) {
    const p = this.p;
    const box = { x: PX - 5, y: p.y - 24, w: 10, h: 23 };
    this.prompt = "";

    for (const g of this.gaps) g.x -= move;
    this.gaps = this.gaps.filter((g) => g.x + g.w > -20);

    for (const e of this.ents) {
      e.t += dt;
      e.x += -move + e.vx * dt;
      if (e.kind === "note" && !e.on) {
        e.vy += 260 * dt; e.y += e.vy * dt;
        if (e.y + e.h >= GROUND) { e.y = GROUND - e.h; e.on = true; e.vy = 0; }
      }
      if (e.kind === "arc") e.on = (e.t + e.ref * 0.37) % 1.7 > 0.95;
      if (e.kind === "approval" && e.on) {
        e.vy = Math.min(e.vy + 400 * dt, 200);
        e.y -= e.vy * dt;
      }
      if (e.kind === "walker" && e.on) { if (e.t > 0.4) e.dead = true; continue; }
      if (e.done || e.dead) continue;

      const hit = overlap(box.x, box.w, e.x, e.w) && overlap(box.y, box.h, e.y, e.h);
      switch (e.kind) {
        case "pickup":
          if (hit) this.collectPickup(e);
          break;
        case "dupe":
          if (hit) this.collectDupe(e);
          break;
        case "module":
          if (overlap(box.x - 3, box.w + 6, e.x, e.w) && overlap(box.y - 3, box.h + 6, e.y, e.h)) this.collectModule(e);
          else if (e.x + e.w < PX - 30) { e.done = true; this.missed.push(e.ref); this.float("MODULE MISSED: IT WILL COME BACK", PX + 40, 70, C.amber); }
          break;
        case "hazard": case "tall": case "flyer": case "paper": case "mail":
          if (hit && this.fairHit(e)) this.hurt(e.label || "ERROR");
          break;
        case "note":
          if (hit) this.hurt("MANUAL TASK");
          break;
        case "arc":
          if (e.on && overlap(box.x, box.w, e.x + 3, e.w - 6) && overlap(box.y, box.h, GROUND - 40, 40)) this.hurt("CONNECTION FAILED");
          break;
        case "walker":
          if (hit) {
            if (p.vy > 0 && box.y + box.h - p.vy * dt <= e.y + 5) this.stomp(e);
            else this.hurt("DIRTY RECORD");
          }
          break;
        case "gate":
          if (e.x + e.w / 2 < PX) this.passGate(e);
          break;
        case "approval":
          if (!e.on && e.x - PX < 160 && e.x - PX > 4) {
            this.prompt = this.opts.touch ? "TAP APPROVE" : "PRESS E TO APPROVE";
            if (p.action > 0) this.approve(e);
          }
          if (!e.on && PX + 5 > e.x) {
            this.hurt("NOT APPROVED");
            e.on = true;
            this.float("NOTHING SHIPS WITHOUT APPROVAL", PX + 60, 60, C.amber);
          }
          break;
        case "finish":
          if (e.x < PX) { e.done = true; this.completeLevel(); }
          break;
        case "socket":
          if (overlap(box.x - 4, box.w + 8, e.x, e.w) && overlap(box.y - 4, box.h + 8, e.y, e.h)) this.connectSocket(e);
          else if (e.x + e.w < PX - 30) e.done = true;
          break;
      }
    }
    this.ents = this.ents.filter((e) => e.x + e.w > -40 && !e.dead && !(e.done && (e.kind === "pickup" || e.kind === "dupe" || e.kind === "module" || e.kind === "socket")));

    for (const f of this.floaters) { f.life -= dt; f.y -= 18 * dt; }
    this.floaters = this.floaters.filter((f) => f.life > 0);
  }

  /** Slightly smaller hitboxes for hazards, so near-misses feel fair. */
  private fairHit(e: Ent) {
    const box = { x: PX - 4, y: this.p.y - 22, w: 8, h: 21 };
    return overlap(box.x, box.w, e.x + 2, e.w - 4) && overlap(box.y, box.h, e.y + 2, e.h - 3);
  }

  private collectPickup(e: Ent) {
    e.done = true;
    this.streak += 1;
    const mult = Math.min(5, 1 + Math.floor(this.streak / 8));
    this.score += 10 * mult;
    this.levelStats.pickups += 1;
    this.sfx("pickup");
    this.sparkle(e.x + e.w / 2, e.y + e.h / 2, C.paper, 4);
    if (mult > 1 && this.streak % 8 === 0) this.float(`STREAK ×${mult}`, PX, this.p.y - 44, C.amber);
    this.emit();
  }

  private collectDupe(e: Ent) {
    e.done = true;
    this.dirty += 1;
    this.streak = 0;
    this.levelStats.dupes += 1;
    this.score = Math.max(0, this.score - 25);
    this.sfx("dupe");
    this.float(this.def?.id === "data" ? "BAD ROW -25" : "DUPLICATE -25", e.x, e.y - 6, C.red);
    this.emit();
  }

  private collectModule(e: Ent) {
    const def = this.def;
    if (!def) return;
    e.done = true;
    const m = def.modules[e.ref];
    if (!this.modules.includes(m.id)) this.modules.push(m.id);
    this.missed = this.missed.filter((i) => i !== e.ref);
    this.score += 250;
    this.p.collectT = 0.45;
    this.sfx("module");
    this.sparkle(e.x + e.w / 2, e.y + e.h / 2, C.orange, 14);
    const have = def.modules.filter((x) => this.modules.includes(x.id)).length;
    this.showBanner(`${m.label} CONNECTED`, `MODULE ${have}/${def.modules.length} · +250`, C.orange);
    this.emit();
  }

  private stomp(e: Ent) {
    e.on = true; e.t = 0;
    this.p.vy = -320; this.p.ground = false; this.p.airT = 0;
    this.score += 50;
    this.levelStats.cleaned += 1;
    this.sfx("stomp");
    this.float("CLEANED +50", e.x, e.y - 8, C.mint);
    this.sparkle(e.x + e.w / 2, e.y + e.h / 2, C.mint, 8);
    this.emit();
  }

  private activateReminder(e: Ent) {
    e.on = true;
    this.score += 50;
    this.levelStats.reminders += 1;
    this.sfx("bonk");
    this.float("REMINDER SENT +50", e.x - 10, e.y - 8, C.mint);
    this.sparkle(e.x + e.w / 2, e.y, C.amber, 8);
    this.emit();
  }

  private approve(e: Ent) {
    e.on = true; e.vy = 40;
    this.score += 150;
    this.levelStats.approvals += 1;
    this.sfx("approve");
    this.showBanner("DRAFT APPROVED", "A PERSON SIGNED IT OFF · +150", C.mint);
    this.emit();
  }

  private passGate(e: Ent) {
    e.done = true; e.on = true;
    const def = this.def;
    if (this.mode === "endless") {
      this.score += 100;
      this.sfx("checkpoint");
      this.emit();
      return;
    }
    if (!def) return;
    this.stage = e.ref;
    this.levelStats.checkpoints += 1;
    const name = def.stages[e.ref];
    let bonus = 100;
    let sub = "CHECKPOINT SAVED · +100";
    if (name === "VALIDATE") {
      if (this.dirty === 0) { bonus = 300; sub = "CLEAN DATA · +300"; }
      else sub = `${this.dirty} ${def.id === "data" ? "BAD ROWS" : "DUPLICATES"} REJECTED · +100`;
      this.dirty = 0;
    }
    if (name === "DRY RUN") { this.p.shield = true; sub = "SHIELD ON: THE NEXT HIT IS CAUGHT"; this.sfx("shield"); }
    this.score += bonus;
    this.sfx("checkpoint");
    this.checkpoint = { level: this.level, stage: e.ref, score: this.score, modules: this.modules.slice(), at: this.distance };
    this.showBanner(name, sub, C.mint);
    this.emit();
  }

  private completeLevel() {
    const def = this.def;
    if (!def) return;
    const missing = def.modules.filter((m) => !this.modules.includes(m.id));
    if (missing.length) {
      // Hybrid runner: the world keeps going until every module is connected.
      for (const m of missing) {
        const idx = def.modules.indexOf(m);
        if (!this.missed.includes(idx)) this.missed.push(idx);
      }
      this.events.push({ at: this.distance + 400 + missing.length * 260, type: "finish", ref: 0, spawned: false });
      this.events.sort((a, b) => a.at - b.at);
      this.showBanner("SYSTEM INCOMPLETE", `STILL MISSING: ${missing.map((m) => m.label).join(", ")}`, C.amber);
      return;
    }
    this.score += this.lives * 200;
    this.lives = Math.min(3, this.lives + 1); // a fresh start for the next world
    this.saveBest();
    this.sfx("level");
    this.checkpoint = { level: this.level + 1, stage: 0, score: this.score, modules: this.modules.slice(), at: 0 };
    this.setScreen("levelComplete");
  }

  /* ------------------------------------------------------------ spawning -- */

  private nextEvent() { return this.events.find((e) => !e.spawned); }

  private spawn() {
    const def = this.mode === "endless" ? LEVELS[Math.floor(this.distance / 2600) % 4] : this.def;
    if (!def) return;
    // Endless: the world changes every 2600px.
    if (this.mode === "endless") {
      const tid = def.theme;
      if (tid !== this.theme) {
        this.theme = tid;
        this.showBanner(`WORLD ${def.world}`, def.name.toUpperCase(), C.orange);
      }
    }

    // Scheduled events take priority and reserve space around themselves.
    const ev = this.nextEvent();
    if (ev && this.distance >= ev.at) {
      ev.spawned = true;
      this.spawnEvent(ev, def);
      this.spawnAt = Math.max(this.spawnAt, this.distance + (ev.type === "approval" ? 200 : 110));
      return;
    }
    // Re-offer missed modules once the next stretch is clear.
    if (this.missed.length && this.distance >= this.spawnAt && (!ev || ev.at - this.distance > 200)) {
      const idx = this.missed.shift()!;
      this.spawnEvent({ at: this.distance, type: "module", ref: idx, spawned: true }, def);
      this.spawnAt = this.distance + 120;
      return;
    }
    if (this.distance < this.spawnAt) return;

    const progress = this.mode === "endless" ? clamp(this.distance / 12000, 0, 1) : clamp(this.distance / def.length, 0, 1);
    const pool: Pattern[] = progress > 0.3 ? [...def.patterns, ...def.hardPatterns] : def.patterns;
    const pattern = pool[Math.floor(Math.random() * pool.length)];
    const len = this.spawnPattern(pattern, def, progress);
    const gapTime = lerp(0.95, 0.5, progress) + Math.random() * 0.45;
    const next = this.distance + len + this.speed * gapTime + 30;
    // Never run a chunk into a scheduled event.
    if (ev && next > ev.at - 80 && next < ev.at + 60) this.spawnAt = ev.at + 100;
    else this.spawnAt = next;
  }

  private ent(kind: Kind, x: number, y: number, w: number, h: number, extra: Partial<Ent> = {}): Ent {
    const e: Ent = { kind, x, y, w, h, vx: 0, vy: 0, t: 0, label: "", ref: 0, sub: "", on: false, done: false, dead: false, ...extra };
    this.ents.push(e);
    return e;
  }

  private pickupRow(def: LevelDef, x: number, y: number, n: number, dx = 14, arc = 0, force?: keyof typeof PICKUPS) {
    const kind = force ?? (this.mode === "story" && this.def?.id === "infra" && def.stages[this.stage] === "AI DRAFT" ? "draft" : def.pickup);
    const g = PICKUPS[kind];
    for (let i = 0; i < n; i++) {
      const a = n > 1 ? Math.sin((i / (n - 1)) * Math.PI) * arc : 0;
      this.ent("pickup", x + i * dx, y - a, g[0].length, g.length, { sub: kind });
    }
  }

  /** Lay down one chunk at the right edge; returns its length in px. */
  private spawnPattern(pattern: Pattern, def: LevelDef, d: number): number {
    const X = VW + 16;
    const hz = def.hazards;
    const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    const groundHazard = (x: number) => this.ent("hazard", x, GROUND - 14, 14, 14, { label: pick(hz.ground) });
    switch (pattern) {
      case "single":
        groundHazard(X);
        this.pickupRow(def, X - 16, GROUND - 42, 4, 14, 10);
        return 40;
      case "double": {
        const sp = Math.max(112, this.speed * 0.95);
        groundHazard(X); groundHazard(X + sp);
        this.pickupRow(def, X + sp / 2 - 6, GROUND - 16, 1);
        return sp + 20;
      }
      case "tall":
        this.ent("tall", X, GROUND - 30, 14, 30, { label: hz.tall });
        this.pickupRow(def, X - 4, GROUND - 66, 3, 12);
        return 30;
      case "flyLow":
        this.ent("flyer", X + 40, GROUND - 20, 16, 12, { label: hz.flyer, vx: -40 - d * 30 });
        this.pickupRow(def, X, GROUND - 52, 3, 14, 6);
        return 60;
      case "flyHigh":
        // Stay on the ground: the flyer passes overhead, the records are low.
        this.ent("flyer", X + 30, GROUND - 46, 16, 12, { label: hz.flyer, vx: -30, ref: 1 });
        this.pickupRow(def, X, GROUND - 12, 5, 14);
        return 90;
      case "stream":
        this.pickupRow(def, X, GROUND - 12, 6, 13);
        if (d > 0.5) this.pickupRow(def, X + 90, GROUND - 46, 4, 13, 8);
        return 140;
      case "dupes": {
        // A run of lead cards at ground level; the orange double cards are duplicates.
        const n = 6;
        const dupes = new Set<number>([1 + Math.floor(Math.random() * 2), 4]);
        if (d > 0.6) dupes.add(3);
        for (let i = 0; i < n; i++) {
          const x = X + i * 16;
          if (dupes.has(i)) this.ent("dupe", x, GROUND - 11, 9, 7, { sub: def.pickup });
          else this.ent("pickup", x, GROUND - 11, 9, 7, { sub: def.pickup });
        }
        return n * 16;
      }
      case "bump": {
        const n = d > 0.5 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const x = X + i * 70;
          this.ent("block", x, GROUND - 52, 16, 14, { label: "REMIND" });
          this.pickupRow(def, x + 3, GROUND - 66, 1);
          // A hazard well past the block, so jumping it never bonks the block.
          if (i === n - 1 && d > 0.3) groundHazard(x + 96);
        }
        return n * 70 + (d > 0.3 ? 60 : 0);
      }
      case "stomp": {
        this.ent("walker", X, GROUND - 12, 14, 12, { label: hz.walker ?? "DIRTY", vx: -22 });
        this.pickupRow(def, X + 2, GROUND - 52, 3, 12, 6);
        if (d > 0.55) this.ent("walker", X + 70, GROUND - 12, 14, 12, { label: hz.walker ?? "DIRTY", vx: -22 });
        return d > 0.55 ? 90 : 30;
      }
      case "gap": {
        const w = Math.round(lerp(30, 46, d) + Math.random() * 6);
        this.gaps.push({ x: X, w });
        this.pickupRow(def, X - 8, GROUND - 40, 4, (w + 16) / 3, 14);
        return w + 10;
      }
      case "platform": {
        const w = 70 + Math.round(d * 20);
        this.gaps.push({ x: X, w });
        this.ent("platform", X + w / 2 - 16, GROUND - 24, 32, 6, { label: def.id === "data" ? "SEGMENT" : "RACK" });
        this.pickupRow(def, X + w / 2 - 12, GROUND - 38, 3, 10);
        return w + 10;
      }
      case "arc": {
        const n = d > 0.5 ? 2 : 1;
        for (let i = 0; i < n; i++) this.ent("arc", X + i * 90, GROUND - 40, 26, 40, { ref: i });
        this.pickupRow(def, X + 6, GROUND - 12, 2, 12);
        return n * 90;
      }
    }
  }

  private spawnEvent(ev: ScheduledEvent, def: LevelDef) {
    const X = VW + 16;
    if (ev.type === "gate") {
      const name = this.mode === "endless" ? def.name.toUpperCase() : def.stages[ev.ref];
      this.ent("gate", X, GROUND - 58, 30, 58, { label: name, ref: ev.ref, sub: name === "VALIDATE" || name === "DRY RUN" ? "scan" : "" });
    } else if (ev.type === "module") {
      const m = def.modules[ev.ref];
      this.ent("module", X + 20, GROUND - 52, 15, 15, { label: m.label, ref: ev.ref, sub: m.icon });
      this.pickupRow(def, X - 20, GROUND - 12, 3, 12);
    } else if (ev.type === "approval") {
      // Three AI drafts come in first, then the gate that only a person can open.
      this.pickupRow(def, X - 50, GROUND - 40, 3, 16, 6, "draft");
      this.ent("approval", X + 70, 0, 14, GROUND, { label: "HUMAN REVIEW" });
    } else if (ev.type === "finish") {
      this.ent("finish", X + 10, GROUND - 70, 24, 70, { label: "WORLD COMPLETE" });
    }
  }

  /* --------------------------------------------------------------- boss -- */

  private updateBoss(dt: number) {
    const b = this.boss;
    b.t += dt;
    b.flashT = Math.max(0, b.flashT - dt);
    b.beamT = Math.max(0, b.beamT - dt);
    if (b.defeated) {
      b.defeatT += dt;
      if (b.defeatT > 0.1 && b.defeatT < 1.4 && Math.random() < 0.6) {
        const cols = [C.paper, C.amber, C.surface, C.orange];
        this.particle(b.x + Math.random() * 70, 80 + Math.random() * 100, (Math.random() - 0.5) * 160, -60 - Math.random() * 120, 1.4, cols[Math.floor(Math.random() * 4)], 2, 300);
      }
      if (b.defeatT > 5.2 && this.screen === "playing") {
        this.score += 1000 + this.lives * 300;
        this.endlessUnlocked = true;
        store(STORE.unlocked, "1");
        this.saveBest();
        this.sfx("victory");
        this.setScreen("victory");
      }
      return;
    }
    const rage = 4 - b.hp;
    b.attackT -= dt;
    if (b.attackT <= 0) {
      b.attackT = lerp(2.3, 1.25, rage / 3) + Math.random() * 0.5;
      const roll = Math.random();
      if (roll < 0.4) {
        this.ent("paper", b.x - 6, GROUND - 13, 13, 13, { label: "COPY-PASTE", vx: -40 - rage * 10 });
      } else if (roll < 0.75) {
        const high = Math.random() < 0.35;
        this.ent("mail", b.x - 10, high ? GROUND - 46 : GROUND - 20, 16, 11, { label: high ? "CC ALL" : "URGENT", vx: -70 - rage * 10, ref: high ? 1 : 0 });
      } else {
        const n = 2 + (rage > 1 ? 1 : 0);
        for (let i = 0; i < n; i++) this.ent("note", 170 + i * 46 + Math.random() * 20, -12 - i * 18, 10, 10, { label: "TODO" });
      }
    }
    b.socketT -= dt;
    const socketOut = this.ents.some((e) => e.kind === "socket" && !e.done);
    if (b.socketT <= 0 && !socketOut && b.connected < 4) {
      b.socketT = 4.2;
      this.ent("socket", b.x - 30, GROUND - 50, 18, 18, { label: BOSS.sockets[b.connected], ref: b.connected });
    }
  }

  private connectSocket(e: Ent) {
    e.done = true;
    const b = this.boss;
    b.connected += 1; b.hp -= 1; b.flashT = 0.4; b.beamT = 0.5;
    this.score += 500;
    this.sfx("bossHit");
    if (!this.opts.reducedMotion) this.shake = 0.35;
    this.showBanner(`${e.label} CONNECTED`, `${b.connected}/4 SYSTEMS ONLINE · +500`, C.mint);
    if (b.hp <= 0) {
      b.defeated = true; b.defeatT = 0;
      this.ents = this.ents.filter((x) => !["paper", "mail", "note", "socket"].includes(x.kind));
      this.banner = null;
    }
    this.emit();
  }

  /* ------------------------------------------------------------- effects -- */

  private showBanner(text: string, sub: string, color: string) { this.banner = { text, sub, t: 2.2, color }; }
  private float(text: string, x: number, y: number, color: string) { this.floaters.push({ text, x, y, life: 1.1, color }); }
  private particle(x: number, y: number, vx: number, vy: number, life: number, color: string, size = 1, grav = 0) {
    this.parts.push({ x, y, vx, vy, life, max: life, color, size, grav });
  }
  private sparkle(x: number, y: number, color: string, n: number) {
    const count = this.opts.reducedMotion ? Math.ceil(n / 3) : n;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      this.particle(x, y, Math.cos(a) * 60, Math.sin(a) * 60, 0.4, color, 1);
    }
  }
  private updateParticles(dt: number) {
    for (const q of this.parts) { q.life -= dt; q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    this.parts = this.parts.filter((q) => q.life > 0);
  }

  /* ============================================================= RENDER == */

  private render() {
    const ctx = this.ctx;
    const rm = this.opts.reducedMotion;
    ctx.save();
    if (this.shake > 0 && !rm) ctx.translate(Math.round((Math.random() - 0.5) * 4), Math.round((Math.random() - 0.5) * 3));

    const theme = getTheme(this.theme);
    drawBackground(ctx, theme, this.offset, rm);

    // gaps
    for (const g of this.gaps) {
      ctx.fillStyle = theme.pit;
      ctx.fillRect(Math.round(g.x), GROUND, Math.round(g.w), VH - GROUND);
      ctx.fillStyle = theme.edge;
      ctx.fillRect(Math.round(g.x) - 1, GROUND, 1, 6);
      ctx.fillRect(Math.round(g.x + g.w), GROUND, 1, 6);
    }

    if (this.level === 4 && this.mode === "story") this.drawBoss(ctx);
    for (const e of this.ents) this.drawEnt(ctx, e);
    this.drawPlayer(ctx);

    for (const q of this.parts) {
      ctx.globalAlpha = clamp(q.life / q.max, 0, 1);
      ctx.fillStyle = q.color;
      ctx.fillRect(Math.round(q.x), Math.round(q.y), q.size, q.size);
    }
    ctx.globalAlpha = 1;
    for (const f of this.floaters) {
      ctx.globalAlpha = clamp(f.life * 2, 0, 1);
      drawText(ctx, f.text, f.x, f.y, f.color, { align: "center", shadow: C.ink });
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (this.flash > 0) { ctx.fillStyle = "rgba(255,91,31,0.18)"; ctx.fillRect(0, 0, VW, VH); }
    if (this.screen === "playing" || this.screen === "paused") this.drawHud(ctx);
    if (this.level === 4 && this.boss.defeated) this.drawSystemsOnline(ctx);
    if (this.screen !== "playing") { ctx.fillStyle = "rgba(13,13,16,0.35)"; ctx.fillRect(0, 0, VW, VH); }
  }

  private drawPlayer(ctx: CanvasRenderingContext2D) {
    const p = this.p;
    let anim: AnimName = "idle";
    let fi = 0;
    const victory = this.screen === "levelComplete" || this.screen === "victory" || this.boss.defeated;
    if (p.dead) { anim = "gameover"; fi = p.deadT < 0.35 ? 0 : p.deadT < 0.75 ? 1 : 2; }
    else if (victory) { anim = "victory"; fi = Math.floor(this.time / 0.2) % 3; }
    else if (this.screen === "gameover") { anim = "gameover"; fi = 2; }
    else if (p.hurtT > 0) anim = "hurt";
    else if (!p.ground) anim = p.vy < 0 ? "jump" : "fall";
    else if (p.landT > 0) anim = "land";
    else if (p.collectT > 0) { anim = "collect"; fi = Math.floor(this.time / 0.12) % 2; }
    else if (this.speed > 8) { anim = "run"; fi = Math.floor(p.run) % 6; }
    else { anim = "idle"; const seq = [0, 0, 1, 1, 0, 0, 1, 2, 1, 0]; fi = seq[Math.floor(this.time / 0.22) % seq.length]; }

    const frames = this.frames.get(anim)!;
    const img = frames[Math.min(fi, frames.length - 1)];
    const flicker = p.inv > 0 && !p.dead && Math.floor(this.time / 0.08) % 2 === 0;
    if (flicker) ctx.globalAlpha = this.opts.reducedMotion ? 0.55 : 0.25;
    // shadow
    if (p.y < GROUND + 1 && !this.overGap()) {
      ctx.fillStyle = C.shadow;
      const w = Math.max(4, 12 - Math.round((GROUND - p.y) / 8));
      ctx.fillRect(PX - w / 2, GROUND, w, 2);
    }
    ctx.drawImage(img, Math.round(PX - 12), Math.round(p.y - 31));
    ctx.globalAlpha = 1;
    if (p.shield && !p.dead) {
      ctx.strokeStyle = C.mint;
      ctx.globalAlpha = 0.6 + Math.sin(this.time * 8) * 0.2;
      ctx.lineWidth = 1;
      ctx.strokeRect(PX - 11.5, p.y - 31.5, 23, 31);
      ctx.globalAlpha = 1;
    }
  }

  private drawEnt(ctx: CanvasRenderingContext2D, e: Ent) {
    const x = Math.round(e.x), y = Math.round(e.y);
    const t = this.time;
    switch (e.kind) {
      case "pickup": {
        const bob = this.opts.reducedMotion ? 0 : Math.round(Math.sin(t * 5 + e.x * 0.05));
        drawGrid(ctx, PICKUPS[e.sub as keyof typeof PICKUPS] ?? PICKUPS.lead, x, y + bob);
        break;
      }
      case "dupe": {
        // Two stacked cards, orange-tinted: a duplicate contact.
        ctx.fillStyle = C.red; ctx.fillRect(x + 2, y - 2, 9, 7);
        drawGrid(ctx, PICKUPS.lead, x, y, { X: C.ink, W: "#ffd0b8", O: C.red, G: C.red, g: C.orange });
        drawText(ctx, "2×", x + 4, y - 9, C.red, { align: "center", shadow: C.ink });
        break;
      }
      case "module": {
        const bob = this.opts.reducedMotion ? 0 : Math.round(Math.sin(t * 4) * 2);
        const yy = y + bob;
        if (!this.opts.reducedMotion) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 6); ctx.fillStyle = C.orange; ctx.fillRect(x - 3, yy - 3, e.w + 6, e.h + 6); ctx.globalAlpha = 1; }
        ctx.fillStyle = C.ink; ctx.fillRect(x - 1, yy - 1, e.w + 2, e.h + 2);
        ctx.fillStyle = C.orange; ctx.fillRect(x, yy, e.w, e.h);
        ctx.fillStyle = C.ink; ctx.fillRect(x + 1, yy + 1, e.w - 2, e.h - 2);
        drawMask(ctx, ICONS[e.sub as keyof typeof ICONS], x + 3, yy + 3, C.paper);
        drawText(ctx, e.label, x + e.w / 2, yy - 10, C.orange, { align: "center", shadow: C.ink });
        break;
      }
      case "hazard": this.drawHazard(ctx, x, y, e); break;
      case "tall": {
        // A striped barrier.
        ctx.fillStyle = C.ink; ctx.fillRect(x, y, e.w, e.h);
        for (let i = 0; i < e.h; i += 6) { ctx.fillStyle = i % 12 ? C.paper : C.orange; ctx.fillRect(x + 1, y + 1 + i, e.w - 2, 5); }
        drawText(ctx, e.label, x + e.w / 2, y - 8, C.paper, { align: "center", shadow: C.ink });
        break;
      }
      case "flyer": case "mail": {
        const flap = Math.floor(t * 10) % 2;
        ctx.fillStyle = C.ink; ctx.fillRect(x, y, e.w, e.h);
        ctx.fillStyle = e.kind === "mail" ? C.amber : C.paper; ctx.fillRect(x + 1, y + 1, e.w - 2, e.h - 2);
        ctx.fillStyle = C.ink;
        for (let i = 0; i < 4; i++) { ctx.fillRect(x + 2 + i, y + 2 + i, 1, 1); ctx.fillRect(x + e.w - 3 - i, y + 2 + i, 1, 1); }
        ctx.fillStyle = C.red; ctx.fillRect(x + e.w - 5, y - 2, 5, 5);
        ctx.fillStyle = C.paper; ctx.fillRect(x + e.w - 3, y - 1, 1, 2); ctx.fillRect(x + e.w - 3, y + 2, 1, 1);
        ctx.fillStyle = C.surface; ctx.fillRect(x + 4, y + (flap ? -3 : e.h), 6, 3);
        drawText(ctx, e.label, x + e.w / 2, y - 9, e.kind === "mail" ? C.amber : C.paper, { align: "center", shadow: C.ink });
        break;
      }
      case "walker": {
        if (e.on) { ctx.fillStyle = C.mint; ctx.fillRect(x, GROUND - 3, e.w, 3); break; }
        const step = Math.floor(t * 8) % 2;
        ctx.fillStyle = C.ink; ctx.fillRect(x, y, e.w, e.h - 3);
        ctx.fillStyle = "#7a5b3a"; ctx.fillRect(x + 1, y + 1, e.w - 2, e.h - 5);
        ctx.fillStyle = "#5a4028"; ctx.fillRect(x + 3, y + 2, 3, 2); ctx.fillRect(x + 9, y + 5, 2, 2);
        ctx.fillStyle = C.paper; ctx.fillRect(x + 2, y + 3, 3, 2); ctx.fillStyle = C.ink; ctx.fillRect(x + 2, y + 3, 1, 1);
        ctx.fillStyle = C.ink; ctx.fillRect(x + 2 + step, y + e.h - 3, 2, 3); ctx.fillRect(x + e.w - 4 - step, y + e.h - 3, 2, 3);
        drawText(ctx, e.label, x + e.w / 2, y - 8, C.amber, { align: "center", shadow: C.ink });
        break;
      }
      case "block": {
        ctx.fillStyle = C.ink; ctx.fillRect(x, y, e.w, e.h);
        ctx.fillStyle = e.on ? C.green : C.amber; ctx.fillRect(x + 1, y + 1, e.w - 2, e.h - 2);
        ctx.fillStyle = e.on ? C.mint : "#c9852f"; ctx.fillRect(x + 1, y + e.h - 3, e.w - 2, 2);
        if (e.on) { ctx.fillStyle = C.paper; ctx.fillRect(x + 4, y + 7, 2, 2); ctx.fillRect(x + 6, y + 8, 2, 2); ctx.fillRect(x + 8, y + 6, 2, 2); ctx.fillRect(x + 10, y + 4, 2, 2); }
        else drawMask(ctx, ICONS.bell, x + 4, y + 2, C.ink);
        drawText(ctx, e.on ? "SENT" : e.label, x + e.w / 2, y - 8, e.on ? C.mint : C.paper, { align: "center", shadow: C.ink });
        break;
      }
      case "platform": {
        ctx.fillStyle = C.ink; ctx.fillRect(x, y, e.w, e.h);
        ctx.fillStyle = this.theme === "data" ? C.green : "#3a3a44"; ctx.fillRect(x + 1, y + 1, e.w - 2, e.h - 2);
        ctx.fillStyle = this.theme === "data" ? C.mint : C.orange; ctx.fillRect(x + 1, y + 1, e.w - 2, 1);
        ctx.fillStyle = C.ink; ctx.fillRect(x + 4, y + e.h, 2, VH - y); ctx.fillRect(x + e.w - 6, y + e.h, 2, VH - y);
        drawText(ctx, e.label, x + e.w / 2, y + 10, C.paper, { align: "center" });
        break;
      }
      case "arc": {
        ctx.fillStyle = C.ink; ctx.fillRect(x, GROUND - 8, 5, 8); ctx.fillRect(x + e.w - 5, GROUND - 8, 5, 8);
        ctx.fillStyle = "#3a3a44"; ctx.fillRect(x + 1, GROUND - 40, 3, 32); ctx.fillRect(x + e.w - 4, GROUND - 40, 3, 32);
        ctx.fillStyle = C.orange; ctx.fillRect(x + 1, GROUND - 42, 3, 2); ctx.fillRect(x + e.w - 4, GROUND - 42, 3, 2);
        const warn = !e.on && (e.t + e.ref * 0.37) % 1.7 > 0.7;
        if (e.on) {
          ctx.fillStyle = this.opts.reducedMotion ? C.orange : Math.floor(t * 30) % 2 ? C.paper : C.orange;
          for (let yy = GROUND - 38; yy < GROUND - 2; yy += 2) {
            const zig = Math.floor(Math.sin(yy * 0.9 + t * 40) * 3);
            ctx.fillRect(x + 6 + ((yy / 2) % 3) * 4 + zig, yy, 4, 2);
          }
        } else if (warn) {
          ctx.fillStyle = C.orange;
          ctx.fillRect(x + 4, GROUND - 38, 1, 1); ctx.fillRect(x + e.w - 5, GROUND - 38, 1, 1);
        }
        drawText(ctx, e.on ? "API FAIL" : "API", x + e.w / 2, GROUND - 50, e.on ? C.orange : C.paper, { align: "center", shadow: C.ink });
        break;
      }
      case "gate": {
        const col = e.on ? C.mint : C.paper;
        ctx.fillStyle = C.ink; ctx.fillRect(x, y, 4, e.h); ctx.fillRect(x + e.w - 4, y, 4, e.h);
        ctx.fillStyle = e.on ? C.green : "#4a4a52"; ctx.fillRect(x + 1, y + 1, 2, e.h - 1); ctx.fillRect(x + e.w - 3, y + 1, 2, e.h - 1);
        const tw = textWidth(e.label) + 8;
        const bx = x + e.w / 2 - tw / 2;
        ctx.fillStyle = C.ink; ctx.fillRect(bx, y - 10, tw, 10);
        ctx.fillStyle = e.on ? C.green : C.orange; ctx.fillRect(bx + 1, y - 9, tw - 2, 8);
        drawText(ctx, e.label, x + e.w / 2, y - 7, e.on ? C.paper : C.ink, { align: "center" });
        if (e.sub === "scan" && !e.on) {
          const sy = y + 4 + Math.floor(((t * 50) % (e.h - 8)));
          ctx.fillStyle = C.mint; ctx.globalAlpha = 0.7; ctx.fillRect(x + 4, sy, e.w - 8, 1); ctx.globalAlpha = 1;
        }
        if (e.on) drawText(ctx, "OK", x + e.w / 2, y + 6, col, { align: "center" });
        break;
      }
      case "approval": {
        ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y, e.w + 2, e.h);
        for (let i = 0; i < e.h; i += 8) { ctx.fillStyle = i % 16 ? "#3a3a44" : C.amber; ctx.fillRect(x, y + i, e.w, 7); }
        const sx = x - 30, sy = Math.max(8, y + e.h - 80);
        if (!e.on) {
          ctx.fillStyle = C.ink; ctx.fillRect(sx, sy, 74, 22); ctx.fillStyle = C.paper; ctx.fillRect(sx + 1, sy + 1, 72, 20);
          drawText(ctx, "HUMAN REVIEW", sx + 37, sy + 4, C.ink, { align: "center" });
          drawText(ctx, "3 AI DRAFTS", sx + 37, sy + 12, C.green, { align: "center" });
        }
        break;
      }
      case "finish": {
        ctx.fillStyle = C.ink; ctx.fillRect(x, y, 3, e.h);
        ctx.fillStyle = C.paper; ctx.fillRect(x + 1, y, 1, e.h);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { ctx.fillStyle = (r + c) % 2 ? C.ink : C.paper; ctx.fillRect(x + 3 + c * 4, y + r * 4, 4, 4); }
        drawText(ctx, e.label, x + 14, y - 9, C.orange, { align: "center", shadow: C.ink });
        break;
      }
      case "socket": {
        const bob = this.opts.reducedMotion ? 0 : Math.round(Math.sin(t * 5) * 2);
        const yy = y + bob;
        ctx.fillStyle = C.mint; ctx.globalAlpha = 0.35; ctx.fillRect(x - 3, yy - 3, e.w + 6, e.h + 6); ctx.globalAlpha = 1;
        ctx.fillStyle = C.ink; ctx.fillRect(x, yy, e.w, e.h);
        ctx.fillStyle = C.green; ctx.fillRect(x + 1, yy + 1, e.w - 2, e.h - 2);
        ctx.fillStyle = C.paper; ctx.fillRect(x + 5, yy + 4, 2, 5); ctx.fillRect(x + 11, yy + 4, 2, 5); ctx.fillRect(x + 4, yy + 9, 10, 4); ctx.fillRect(x + 8, yy + 13, 2, 3);
        drawText(ctx, e.label, x + e.w / 2, yy - 16, C.mint, { align: "center", shadow: C.ink });
        drawText(ctx, "CONNECT", x + e.w / 2, yy - 9, C.paper, { align: "center", shadow: C.ink });
        break;
      }
      case "paper": {
        const r = Math.floor(t * 12) % 4;
        ctx.fillStyle = C.ink; ctx.fillRect(x, y, e.w, e.h);
        ctx.fillStyle = C.paper; ctx.fillRect(x + 1, y + 1, e.w - 2, e.h - 2);
        ctx.fillStyle = C.grey;
        for (let i = 0; i < 3; i++) ctx.fillRect(x + 2 + ((i + r) % 4) * 2, y + 3 + i * 3, 5, 1);
        drawText(ctx, e.label, x + e.w / 2, y - 8, C.paper, { align: "center", shadow: C.ink });
        break;
      }
      case "note": {
        if (!e.on) { ctx.fillStyle = C.shadow; ctx.fillRect(x, GROUND - 1, e.w, 2); }
        ctx.fillStyle = C.ink; ctx.fillRect(x, y, e.w, e.h);
        ctx.fillStyle = C.amber; ctx.fillRect(x + 1, y + 1, e.w - 2, e.h - 2);
        ctx.fillStyle = "#c9852f"; ctx.fillRect(x + 2, y + 3, 6, 1); ctx.fillRect(x + 2, y + 5, 4, 1);
        if (!e.on) drawText(ctx, e.label, x + e.w / 2, y - 8, C.amber, { align: "center", shadow: C.ink });
        break;
      }
    }
  }

  private drawHazard(ctx: CanvasRenderingContext2D, x: number, y: number, e: Ent) {
    const w = e.w, h = e.h;
    ctx.fillStyle = C.ink; ctx.fillRect(x, y, w, h);
    switch (this.theme) {
      case "city": // a pile of spam envelopes
        ctx.fillStyle = C.paper; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
        ctx.fillStyle = C.ink; ctx.fillRect(x + 1, y + 6, w - 2, 1); ctx.fillRect(x + 1, y + 10, w - 2, 1);
        ctx.fillStyle = C.red; ctx.fillRect(x + 3, y + 2, 2, 2); ctx.fillRect(x + 9, y + 7, 2, 2);
        break;
      case "office": // a calendar block with a conflict cross
        ctx.fillStyle = C.paper; ctx.fillRect(x + 1, y + 3, w - 2, h - 4);
        ctx.fillStyle = C.red; ctx.fillRect(x + 1, y + 1, w - 2, 3);
        ctx.fillStyle = C.red;
        for (let i = 0; i < 7; i++) { ctx.fillRect(x + 3 + i, y + 5 + i, 2, 1); ctx.fillRect(x + w - 5 - i, y + 5 + i, 2, 1); }
        break;
      case "data": { // a corrupted block, glitching
        const g = Math.floor(this.time * 10) % 3;
        ctx.fillStyle = "#3d1f2a"; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
        ctx.fillStyle = C.red; ctx.fillRect(x + 1, y + 3 + g, w - 2, 2);
        ctx.fillStyle = C.orange; ctx.fillRect(x + 3 + g, y + 8, 5, 2);
        ctx.fillStyle = C.mint; ctx.fillRect(x + 8 - g, y + 11, 3, 1);
        break;
      }
      default: { // a failing server
        ctx.fillStyle = "#2c2c36"; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
        ctx.fillStyle = "#1a1a21"; ctx.fillRect(x + 2, y + 4, w - 4, 2); ctx.fillRect(x + 2, y + 8, w - 4, 2);
        ctx.fillStyle = Math.floor(this.time * 6) % 2 ? C.red : C.orange; ctx.fillRect(x + w - 4, y + 2, 2, 1);
        if (!this.opts.reducedMotion && Math.random() < 0.1) this.particle(x + w / 2, y, (Math.random() - 0.5) * 40, -40, 0.3, C.amber);
      }
    }
    drawText(ctx, e.label, x + w / 2, y - 8, C.paper, { align: "center", shadow: C.ink });
  }

  private drawBoss(ctx: CanvasRenderingContext2D) {
    const b = this.boss;
    if (b.defeated && b.defeatT > 1.2) return;
    const rm = this.opts.reducedMotion;
    const bob = rm ? 0 : Math.round(Math.sin(b.t * 2) * 2);
    const x = b.x, base = GROUND;
    const fade = b.defeated ? clamp(1 - b.defeatT / 1.2, 0, 1) : 1;
    ctx.globalAlpha = fade;
    const flash = b.flashT > 0 && Math.floor(b.flashT * 20) % 2 === 0;
    const paper = flash ? C.orange : C.paper;
    // A teetering tower of paperwork: binders, printouts, sticky notes.
    ctx.fillStyle = C.ink; ctx.fillRect(x - 2, base - 96 + bob, 76, 96 - bob);
    const rows = [ [0, 74, "#5a4a3a"], [4, 66, paper], [10, 70, "#2f5d50"], [16, 60, paper], [22, 68, "#7a3a2a"], [28, 64, paper], [34, 70, paper], [40, 58, "#2f5d50"], [46, 66, paper], [52, 62, "#7a3a2a"], [58, 70, paper], [64, 60, paper], [70, 66, "#5a4a3a"], [76, 56, paper], [82, 62, paper], [88, 50, paper] ] as const;
    for (const [dy, w, col] of rows) {
      const sway = rm ? 0 : Math.round(Math.sin(b.t * 2 + dy * 0.1) * (dy / 40));
      ctx.fillStyle = col; ctx.fillRect(x + (74 - w) / 2 + sway, base - 6 - dy + bob, w, 5);
      if (col === paper) { ctx.fillStyle = C.grey; ctx.fillRect(x + (74 - w) / 2 + 3 + sway, base - 4 - dy + bob, w - 10, 1); }
    }
    // Face: two exclamation-mark eyes and a printer slot mouth.
    const fy = base - 66 + bob;
    ctx.fillStyle = C.ink; ctx.fillRect(x + 18, fy, 38, 22);
    ctx.fillStyle = flash ? C.paper : C.red;
    ctx.fillRect(x + 24, fy + 3, 4, 9); ctx.fillRect(x + 24, fy + 14, 4, 3);
    ctx.fillRect(x + 46, fy + 3, 4, 9); ctx.fillRect(x + 46, fy + 14, 4, 3);
    ctx.fillStyle = "#3a3a44"; ctx.fillRect(x + 32, fy + 16, 10, 3);
    // sticky notes
    ctx.fillStyle = C.amber; ctx.fillRect(x + 2, base - 40 + bob, 8, 8); ctx.fillRect(x + 62, base - 78 + bob, 8, 8); ctx.fillRect(x + 58, base - 28 + bob, 8, 8);
    ctx.globalAlpha = 1;
    if (!b.defeated) {
      drawText(ctx, BOSS.name, x + 36, base - 116 + bob, C.paper, { align: "center", shadow: C.ink });
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = C.ink; ctx.fillRect(x + 6 + i * 16, base - 106 + bob, 14, 5);
        ctx.fillStyle = i < b.hp ? C.red : C.green; ctx.fillRect(x + 7 + i * 16, base - 105 + bob, 12, 3);
      }
    }
    // Connection beam from Nelbin to the boss.
    if (b.beamT > 0) {
      ctx.fillStyle = C.mint;
      const y0 = this.p.y - 16;
      for (let px = PX + 8; px < x; px += 3) ctx.fillRect(px, Math.round(lerp(y0, base - 56, (px - PX) / (x - PX))) + (rm ? 0 : Math.round(Math.sin(px + this.time * 60))), 2, 2);
    }
  }

  private drawSystemsOnline(ctx: CanvasRenderingContext2D) {
    const t = this.boss.defeatT - 1.2;
    if (t < 0) return;
    const nodes = [
      { x: 48, label: "GROWTH" }, { x: 136, label: "WEBINARS" }, { x: 248, label: "DATA" }, { x: 336, label: "INFRA + AI" },
    ];
    const y = 70;
    const k = clamp(t / 1.6, 0, 1);
    ctx.fillStyle = "rgba(13,13,16,0.55)"; ctx.fillRect(0, 34, VW, 84);
    // line through all four, drawing left to right
    ctx.fillStyle = C.mint;
    ctx.fillRect(48, y, Math.round((336 - 48) * k), 2);
    nodes.forEach((n, i) => {
      const on = k >= (n.x - 48) / (336 - 48) - 0.001;
      ctx.fillStyle = C.ink; ctx.fillRect(n.x - 6, y - 5, 13, 12);
      ctx.fillStyle = on ? C.green : "#3a3a44"; ctx.fillRect(n.x - 5, y - 4, 11, 10);
      if (on) { ctx.fillStyle = C.paper; ctx.fillRect(n.x - 2, y, 2, 2); ctx.fillRect(n.x, y + 1, 2, 2); ctx.fillRect(n.x + 2, y - 1, 2, 2); }
      drawText(ctx, n.label, n.x, y + 11, on ? C.mint : C.grey, { align: "center" });
      void i;
    });
    if (t > 1.8) {
      drawText(ctx, "SYSTEMS ONLINE.", VW / 2, 42, C.paper, { scale: 2, align: "center", shadow: C.ink });
      drawText(ctx, "MANUAL WORK ELIMINATED.", VW / 2, 96, C.orange, { scale: 2, align: "center", shadow: C.ink });
    }
  }

  private drawHud(ctx: CanvasRenderingContext2D) {
    const def = this.def;
    // panel
    ctx.fillStyle = "rgba(13,13,16,0.72)";
    ctx.fillRect(0, 0, VW, 30);
    ctx.fillStyle = C.orange; ctx.fillRect(0, 30, VW, 1);
    // lives
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = i < this.lives ? 1 : 0.22;
      ctx.drawImage(this.headIcon, 4 + i * 15, 2);
    }
    ctx.globalAlpha = 1;
    if (this.p.shield) drawText(ctx, "SHIELD", 4, 20, C.mint);
    // score
    drawText(ctx, pad(this.score), VW - 5, 4, C.paper, { scale: 2, align: "right" });
    drawText(ctx, this.mode === "endless" ? `BEST ${pad(this.endlessBest)}` : `BEST ${pad(this.best)}`, VW - 5, 19, C.grey, { align: "right" });

    // centre: world, stage, progress, module slots
    const cx = VW / 2;
    if (this.mode === "endless") {
      const d = LEVELS[Math.floor(this.distance / 2600) % 4];
      drawText(ctx, `ENDLESS · ${d.name}`, cx, 4, C.paper, { align: "center" });
      drawText(ctx, `${Math.floor(this.distance / 10)} M`, cx, 13, C.orange, { align: "center", scale: 1 });
    } else if (def) {
      drawText(ctx, `WORLD ${def.world} · ${def.name}`, cx, 3, C.paper, { align: "center" });
      // progress bar with stage ticks
      const bx = 100, bw = VW - 200, by = 11;
      ctx.fillStyle = "#2a2a30"; ctx.fillRect(bx, by, bw, 3);
      ctx.fillStyle = C.orange; ctx.fillRect(bx, by, Math.round(bw * clamp(this.distance / def.length, 0, 1)), 3);
      def.stages.forEach((_, i) => {
        const tx = bx + Math.round((bw * (STAGE_LEN_PAD + (i * (def.length - STAGE_LEN_PAD)) / def.stages.length)) / def.length);
        ctx.fillStyle = i <= this.stage && this.levelStats.checkpoints > 0 ? C.mint : C.paper;
        ctx.fillRect(tx, by - 1, 1, 5);
      });
      // module slots
      def.modules.forEach((m, i) => {
        const sx = cx - 34 + i * 18, sy = 17;
        const have = this.modules.includes(m.id);
        ctx.fillStyle = have ? C.orange : "#2a2a30"; ctx.fillRect(sx, sy, 13, 11);
        drawMask(ctx, ICONS[m.icon], sx + 2, sy + 1, have ? C.ink : "#55555e");
      });
    } else {
      drawText(ctx, "FINAL CHALLENGE", cx, 4, C.paper, { align: "center" });
      drawText(ctx, `SYSTEMS CONNECTED ${this.boss.connected}/4`, cx, 14, C.mint, { align: "center" });
    }

    // banner
    if (this.banner) {
      const b = this.banner;
      const a = clamp(b.t * 3, 0, 1);
      ctx.globalAlpha = a;
      const w = Math.max(textWidth(b.text, 2), textWidth(b.sub)) + 16;
      ctx.fillStyle = "rgba(13,13,16,0.82)"; ctx.fillRect(cx - w / 2, 40, w, 28);
      ctx.fillStyle = b.color; ctx.fillRect(cx - w / 2, 40, w, 1); ctx.fillRect(cx - w / 2, 67, w, 1);
      drawText(ctx, b.text, cx, 44, b.color, { scale: 2, align: "center" });
      drawText(ctx, b.sub, cx, 58, C.paper, { align: "center" });
      ctx.globalAlpha = 1;
    }
    if (this.prompt) {
      const on = this.opts.reducedMotion || Math.floor(this.time * 3) % 2 === 0;
      const w = textWidth(this.prompt, 2) + 12;
      ctx.fillStyle = "rgba(13,13,16,0.85)"; ctx.fillRect(cx - w / 2, 76, w, 18);
      if (on) drawText(ctx, this.prompt, cx, 80, C.amber, { scale: 2, align: "center" });
    }
    if (this.screen === "paused") drawText(ctx, "PAUSED", cx, 100, C.paper, { scale: 3, align: "center", shadow: C.ink });
  }
}
