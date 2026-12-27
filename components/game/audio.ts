/**
 * Chiptune sound effects, synthesised with WebAudio: no audio files to download.
 * The AudioContext is created lazily on the first sound (always after a user gesture)
 * and closed in destroy().
 */
export type Sfx =
  | "jump" | "land" | "pickup" | "module" | "hit" | "dupe" | "checkpoint" | "stomp"
  | "bonk" | "approve" | "shield" | "level" | "bossHit" | "victory" | "gameover" | "select" | "fall";

type Note = [freq: number, dur: number, type?: OscillatorType, vol?: number, slideTo?: number];

const SEQ: Record<Sfx, Note[]> = {
  jump: [[330, 0.09, "square", 0.12, 660]],
  land: [[110, 0.05, "triangle", 0.1, 70]],
  pickup: [[880, 0.05, "square", 0.08], [1320, 0.07, "square", 0.08]],
  module: [[523, 0.07, "square", 0.1], [659, 0.07, "square", 0.1], [784, 0.07, "square", 0.1], [1047, 0.16, "square", 0.1]],
  hit: [[220, 0.16, "sawtooth", 0.14, 70]],
  dupe: [[300, 0.07, "square", 0.1], [200, 0.12, "square", 0.1]],
  checkpoint: [[392, 0.08, "triangle", 0.14], [523, 0.08, "triangle", 0.14], [659, 0.14, "triangle", 0.14]],
  stomp: [[180, 0.08, "square", 0.12, 420]],
  bonk: [[988, 0.06, "square", 0.1], [1319, 0.12, "triangle", 0.1]],
  approve: [[659, 0.08, "triangle", 0.14], [880, 0.16, "triangle", 0.14]],
  shield: [[440, 0.08, "triangle", 0.12, 880], [880, 0.12, "triangle", 0.1]],
  level: [[523, 0.1, "square", 0.1], [659, 0.1, "square", 0.1], [784, 0.1, "square", 0.1], [1047, 0.1, "square", 0.1], [784, 0.08, "square", 0.08], [1047, 0.3, "square", 0.1]],
  bossHit: [[130, 0.12, "sawtooth", 0.16, 60], [880, 0.1, "square", 0.1, 1760]],
  victory: [[523, 0.12, "square", 0.1], [659, 0.12, "square", 0.1], [784, 0.12, "square", 0.1], [1047, 0.2, "square", 0.1], [988, 0.1, "square", 0.08], [1047, 0.45, "square", 0.1]],
  gameover: [[392, 0.18, "triangle", 0.14], [330, 0.18, "triangle", 0.14], [262, 0.18, "triangle", 0.14], [196, 0.4, "triangle", 0.14]],
  select: [[660, 0.05, "square", 0.08]],
  fall: [[500, 0.35, "triangle", 0.12, 80]],
};

export class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  muted = false;

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.ctx.destination);
    return this.ctx;
  }

  play(name: Sfx) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    if (ctx.state === "suspended") void ctx.resume();
    let t = ctx.currentTime + 0.005;
    for (const [freq, dur, type = "square", vol = 0.1, slideTo] of SEQ[name]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + dur + 0.02);
      t += dur * 0.85;
    }
  }

  destroy() {
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
  }
}
