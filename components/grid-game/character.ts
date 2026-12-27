/**
 * Nelbin, the protagonist of Out of the Grid.
 *
 * One rig, one head: every frame is drawn from the same skeleton (fixed limb lengths) and the
 * same hand-drawn head, so proportions and the face cannot drift between frames. Adult proportions:
 * the figure stands ~66 px with a 10 px crown-to-chin head (about 6.6 heads), legs are half the height.
 *
 * Skin tones were sampled from the reference photo (public/photos/profile.jpg) and anchored on the
 * mid and shadow values, not the studio highlights, so the sprite never reads lighter than the photo.
 * Green appears only as environment rim light on hair and clothing, never on skin.
 *
 * No imports: `node scripts/grid-sprites.mts` reads this file directly to export the sprite sheet.
 */

export const CELL_W = 56;
export const CELL_H = 72;
/** Boot soles rest on this row; the outline sits on the row below. */
export const GROUND = 70;

/** One character per colour. "." is transparent. */
export const PALETTE: Record<string, string> = {
  // hair
  H: "#0e0d11", h: "#1f1d25", g: "#34313d", G: "#2f8a52",
  // skin (sampled, medium brown)
  D: "#5c3122", s: "#874d35", S: "#a8684b", L: "#bf7d5d",
  // face details
  e: "#160d0b", w: "#c7b3a2", M: "#1b1315", m: "#8a4840", n: "#6e3a2a",
  // sunglasses
  Y: "#070a08", y: "#7fe0a0",
  // trench coat, inner shirt, trousers, boots
  C: "#1c1f1f", c: "#111313", k: "#3a4140", r: "#2f8a52",
  T: "#0d0e0f", t: "#25282a",
  P: "#1a1c1f", p: "#111315",
  B: "#0b0b0c", b: "#2e3234",
  // outline
  X: "#040605",
};

type Grid = string[];
type V = [number, number];

/* ------------------------------------------------------------------ HEADS -- */

/** Side view, facing right, 12 × 13. Anchor: neck at column 5 below the last row. */
const HEAD_SIDE: Grid = [
  "...HHHHH....",
  ".HHHHhhhHH..",
  "HHHHHHHhhhH.",
  "HHHHHHHHHhHH",
  "HHHHHHHHHHHH",
  "HHHHHHSSSHH.",
  "HHHsSSSSMMS.",
  "HHHDsSSSSeS.",
  ".HHDsSSSSSLS",
  "..HssSSSSMMs",
  "...sSSSSSSm.",
  "....sSSSSMM.",
  ".....ssSSM..",
]

/** Front view, 11 × 14. Anchor: neck at column 5 below the last row. */
const HEAD_FRONT: Grid = [
  "...HHHHHH..",
  ".HHHHhhhHHH",
  "HHHHHHHhhHH",
  "HHHLLSHHHHH",
  "HHSSSSSsHHH",
  "HMMMSSSMMMH",
  "SSweSSSewSS",
  "sSSSSLSSSSs",
  ".sSSsDsSSs.",
  ".sMMMMMMMs.",
  "..MSmmmSM..",
  "..sSSMSSs..",
  "...sMMMs...",
  "....sMs....",
]

export type HeadKind = "normal" | "blink" | "shades" | "hurt";

function edit(g: Grid, sets: [number, number, string][]): Grid {
  const out = g.slice();
  for (const [r, c, ch] of sets) out[r] = out[r].slice(0, c) + ch + out[r].slice(c + 1);
  return out;
}

function sideHead(kind: HeadKind): Grid {
  if (kind === "blink") return edit(HEAD_SIDE, [[7, 9, "s"]]);
  if (kind === "shades") return edit(HEAD_SIDE, [[7, 6, "Y"], [7, 7, "Y"], [7, 8, "Y"], [7, 9, "Y"], [7, 10, "y"], [6, 8, "S"], [6, 9, "Y"]]);
  if (kind === "hurt") return edit(HEAD_SIDE, [[6, 8, "S"], [6, 9, "M"], [7, 9, "M"], [10, 9, "n"], [10, 10, "n"], [11, 9, "S"]]);
  return HEAD_SIDE;
}

function frontHead(kind: HeadKind): Grid {
  if (kind === "blink") return edit(HEAD_FRONT, [[6, 2, "s"], [6, 3, "s"], [6, 7, "s"], [6, 8, "s"]]);
  if (kind === "shades") return edit(HEAD_FRONT, [[6, 1, "Y"], [6, 2, "Y"], [6, 3, "y"], [6, 4, "Y"], [6, 5, "Y"], [6, 6, "Y"], [6, 7, "Y"], [6, 8, "y"], [6, 9, "Y"], [5, 4, "S"], [5, 6, "S"]]);
  return HEAD_FRONT;
}

/* ------------------------------------------------------------- SKELETON -- */

const THIGH = 16;
const SHIN = 14;
const TORSO = 18;
const UPPER_ARM = 11;
const FOREARM = 10;
const COAT = 20; // waist to hem, just below the knee

export interface Limb { a: number; b: number } // a: upper segment angle, b: bend at the middle joint
export interface Pose {
  lean: number; // torso angle in degrees; + leans forward (toward +x)
  near: Limb; // near leg: a = thigh angle (0 = straight down, + = forward), b = knee bend (shin swings back)
  far: Limb;
  armNear: Limb; // a = shoulder angle (0 = hanging, + = forward/up), b = elbow bend (forearm swings forward)
  armFar: Limb;
  flare: number; // coat tail angle behind the body, degrees
  wave?: number; // ripple along the coat hem, -1..1
  air?: number; // pixels above the ground (flight); grounded frames put the lowest boot on GROUND
  hipX?: number;
  head?: HeadKind;
  toeNear?: number; // extra foot rotation (+ = toe down)
  toeFar?: number;
}

const rad = (d: number) => (d * Math.PI) / 180;
/** Unit vector for an angle measured from straight down, positive toward +x. */
const dir = (d: number): V => [Math.sin(rad(d)), Math.cos(rad(d))];
const add = (p: V, q: V, k = 1): V => [p[0] + q[0] * k, p[1] + q[1] * k];

/* ------------------------------------------------------------ RASTER -- */

type Canvas = string[][];
const blank = (): Canvas => Array.from({ length: CELL_H }, () => Array(CELL_W).fill("."));

function capsule(cv: Canvas, a: V, b: V, r: number, ch: string) {
  const [x0, x1] = [Math.floor(Math.min(a[0], b[0]) - r - 1), Math.ceil(Math.max(a[0], b[0]) + r + 1)];
  const [y0, y1] = [Math.floor(Math.min(a[1], b[1]) - r - 1), Math.ceil(Math.max(a[1], b[1]) + r + 1)];
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy || 1;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      if (y < 0 || y >= CELL_H || x < 0 || x >= CELL_W) continue;
      const px = x + 0.5, py = y + 0.5;
      const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / len2));
      const qx = a[0] + dx * t - px, qy = a[1] + dy * t - py;
      if (qx * qx + qy * qy <= r * r) cv[y][x] = ch;
    }
}

function poly(cv: Canvas, pts: V[], ch: string) {
  const ys = pts.map((p) => p[1]);
  const xs = pts.map((p) => p[0]);
  for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(CELL_H - 1, Math.ceil(Math.max(...ys))); y++)
    for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(CELL_W - 1, Math.ceil(Math.max(...xs))); x++) {
      const px = x + 0.5, py = y + 0.5;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) cv[y][x] = ch;
    }
}

function stamp(cv: Canvas, g: Grid, ox: number, oy: number) {
  g.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      const x = ox + c, y = oy + r;
      if (ch !== "." && y >= 0 && y < CELL_H && x >= 0 && x < CELL_W) cv[y][x] = ch;
    }
  });
}

const CLOTH = "C";
const HAIR = "Hhg";

/** Green rim light from behind (the left), a soft front edge, then a 1 px outline. */
function finish(cv: Canvas): Canvas {
  const at = (x: number, y: number) => (y >= 0 && y < CELL_H && x >= 0 && x < CELL_W ? cv[y][x] : ".");
  const lit = cv.map((r) => r.slice());
  for (let y = 0; y < CELL_H; y++)
    for (let x = 0; x < CELL_W; x++) {
      const ch = cv[y][x];
      if (ch === ".") continue;
      const back = at(x - 1, y) === ".";
      const top = at(x, y - 1) === ".";
      const front = at(x + 1, y) === ".";
      if (CLOTH.includes(ch) && (back || (top && at(x - 1, y - 1) === "."))) lit[y][x] = "r";
      else if (HAIR.includes(ch) && back) lit[y][x] = "G";
      else if ((ch === "C" || ch === "P") && (front || top)) lit[y][x] = "k";
    }
  const out = lit.map((r) => r.slice());
  for (let y = 0; y < CELL_H; y++)
    for (let x = 0; x < CELL_W; x++) {
      if (lit[y][x] !== ".") continue;
      const n = [at(x, y - 1), at(x, y + 1), at(x - 1, y), at(x + 1, y)];
      if (n.some((v) => v !== ".")) out[y][x] = "X";
    }
  return out;
}

/* ---------------------------------------------------------- SIDE POSE -- */

interface Joints { hip: V; neck: V; shoulder: V; knee: [V, V]; ankle: [V, V]; toe: [V, V]; heel: [V, V] }

function legJoints(hip: V, l: Limb, toe = 0) {
  const knee = add(hip, dir(l.a), THIGH);
  const shinA = l.a - l.b;
  const ankle = add(knee, dir(shinA), SHIN);
  const footA = shinA + 90 + toe; // boot points forward from the shin
  const toeP = add(ankle, dir(footA), 4.5);
  const heel = add(ankle, dir(footA), -1.5);
  return { knee, ankle, toe: toeP, heel };
}

function joints(p: Pose, hip: V): Joints {
  const up: V = [Math.sin(rad(p.lean)), -Math.cos(rad(p.lean))];
  const neck = add(hip, up, TORSO);
  const shoulder = add(hip, up, TORSO - 2);
  const n = legJoints(hip, p.near, p.toeNear);
  const f = legJoints(hip, p.far, p.toeFar);
  return { hip, neck, shoulder, knee: [n.knee, f.knee], ankle: [n.ankle, f.ankle], toe: [n.toe, f.toe], heel: [n.heel, f.heel] };
}

export function drawSide(p: Pose): string[] {
  // Place the hip so the lowest boot point rests on the ground (or `air` px above it).
  let hip: V = [p.hipX ?? 29, 38];
  const probe = joints(p, hip);
  const low = Math.max(...probe.toe.map((t) => t[1]), ...probe.heel.map((t) => t[1]), ...probe.ankle.map((t) => t[1] + 1.5));
  hip = [hip[0], Math.round(hip[1] + (GROUND + 0.5 - low) - (p.air ?? 0))];
  const j = joints(p, hip);
  const cv = blank();
  const fwd: V = [Math.cos(rad(p.lean)), Math.sin(rad(p.lean))];
  const up: V = [Math.sin(rad(p.lean)), -Math.cos(rad(p.lean))];

  const arm = (l: Limb, sleeve: string, hand: string) => {
    const s = add(j.shoulder, fwd, -0.5);
    const e = add(s, dir(l.a), UPPER_ARM);
    const w = add(e, dir(l.a + l.b), FOREARM);
    capsule(cv, s, e, 2.0, sleeve);
    capsule(cv, e, w, 1.8, sleeve);
    capsule(cv, add(w, dir(l.a + l.b), 1.4), add(w, dir(l.a + l.b), 2.4), 1.4, hand);
  };
  const leg = (i: 0 | 1, cloth: string, boot: string) => {
    capsule(cv, j.hip, j.knee[i], 2.6, cloth);
    capsule(cv, j.knee[i], j.ankle[i], 2.1, cloth);
    capsule(cv, j.heel[i], j.toe[i], 1.7, boot);
    capsule(cv, j.ankle[i], add(j.ankle[i], dir(i ? p.far.a - p.far.b : p.near.a - p.near.b), -2.5), 2.0, boot);
  };

  // far side first
  arm(p.armFar, "c", "s");
  leg(1, "p", "B");
  leg(0, "P", "B");

  // coat skirt: front edge stays behind the leading thigh, tail flares behind
  const waistB = add(add(j.hip, fwd, -4.2), up, 1);
  const waistF = add(add(j.hip, fwd, 3.8), up, 1);
  const frontA = Math.min(p.near.a, p.far.a, 10) + p.lean * 0.3;
  const hemF = add(waistF, dir(frontA + 4), COAT - 1);
  const hemB = add(waistB, dir(-p.flare - 6), COAT + 1);
  const midP: V = [(hemF[0] + hemB[0]) / 2, (hemF[1] + hemB[1]) / 2 + 1 + (p.wave ?? 0) * 1.5];
  poly(cv, [waistB, waistF, hemF, midP, hemB], "C");
  // a darker inner fold where the tail separates
  capsule(cv, add(j.hip, fwd, -1), [(midP[0] + hemB[0]) / 2, (midP[1] + hemB[1]) / 2 - 1], 0.6, "c");

  // torso: slim chest, narrower waist
  poly(cv, [add(add(j.hip, fwd, -4), up, 2), add(add(j.hip, fwd, 3.6), up, 2), add(add(j.shoulder, fwd, 4.2), up, -1), add(add(j.neck, fwd, 2), up, 0.5), add(add(j.neck, fwd, -3.5), up, 0.5), add(add(j.shoulder, fwd, -4.4), up, -1)], "C");
  // belt line and the inner shirt at the open collar
  capsule(cv, add(j.hip, fwd, -3.5), add(j.hip, fwd, 3.2), 0.5, "c");
  capsule(cv, add(add(j.neck, fwd, 1), up, -1), add(add(j.neck, fwd, 2.2), up, -5), 0.6, "T");
  // neck and the raised coat collar behind it
  capsule(cv, j.neck, add(j.neck, up, 3), 1.4, "s");
  capsule(cv, add(add(j.neck, fwd, -2.5), up, -1), add(add(j.neck, fwd, -2), up, 3), 1.1, "C");

  // head: anchor column 5 sits over the neck, last row just above it
  const g = sideHead(p.head ?? "normal");
  const top = add(j.neck, up, 3);
  stamp(cv, g, Math.round(top[0] - 5), Math.round(top[1] - g.length + 1));

  arm(p.armNear, "C", "S");
  return finish(cv).map((r) => r.join(""));
}

/* --------------------------------------------------------- FRONT VIEW -- */

export interface FrontPose {
  head?: HeadKind;
  armL?: Limb; // viewer-left arm: a = angle out from the body, b = elbow bend (forearm swings in/up)
  armR?: Limb;
  air?: number;
  wave?: number; // coat hem sway, -1..1
}

/** Front view: the full-body reference, and the victory animation (a fist pump to camera). */
export function drawFront(o: FrontPose = {}): string[] {
  const cv = blank();
  const cx = 28;
  const lift = o.air ?? 0;
  const hipY = GROUND - 31 - lift;
  const sh = hipY - 17; // shoulder line
  const hem = hipY + COAT;
  const w = o.wave ?? 0;
  const legX = 3;
  // legs and boots
  for (const s of [-1, 1]) {
    capsule(cv, [cx + s * legX, hipY], [cx + s * legX, GROUND - 4 - lift], 2.3, s < 0 ? "P" : "p");
    capsule(cv, [cx + s * legX - (s < 0 ? 1 : 0), GROUND - 2 - lift], [cx + s * legX + (s < 0 ? 0 : 1), GROUND - 1 - lift], 2.0, "B");
  }
  // coat: 17 px shoulders, a slim waist, a long skirt that opens over the legs
  poly(cv, [[cx - 8.5, sh], [cx + 8.5, sh], [cx + 7.5, hipY - 1], [cx + 9.5 + w, hem], [cx + 3.5, hem + 0.5], [cx + 1, hipY + 2], [cx - 1, hipY + 2], [cx - 3.5, hem + 0.5], [cx - 9.5 + w, hem], [cx - 7.5, hipY - 1]], "C");
  // inner shirt in the V of the lapels, lapel edges, belt
  poly(cv, [[cx - 3, sh], [cx + 3, sh], [cx + 0.6, hipY - 2], [cx - 0.6, hipY - 2]], "T");
  capsule(cv, [cx - 3.2, sh + 1], [cx - 0.8, hipY - 3], 0.5, "k");
  capsule(cv, [cx + 3.2, sh + 1], [cx + 0.8, hipY - 3], 0.5, "k");
  capsule(cv, [cx - 7, hipY - 1], [cx + 7, hipY - 1], 0.5, "c");
  for (let y = Math.round(hipY + 4); y < hem - 1; y++) {
    cv[y][Math.round(cx - 6 + w * 0.5)] = "c";
    cv[y][Math.round(cx + 6 + w * 0.5)] = "c";
  }
  // arms in sleeves
  const arm = (s: -1 | 1, l: Limb) => {
    const sp: V = [cx + s * 8.2, sh + 2];
    const e: V = [sp[0] + s * Math.sin(rad(l.a)) * UPPER_ARM, sp[1] + Math.cos(rad(l.a)) * UPPER_ARM];
    const fa = l.a + l.b;
    const wr: V = [e[0] + s * Math.sin(rad(fa)) * FOREARM, e[1] + Math.cos(rad(fa)) * FOREARM];
    capsule(cv, sp, e, 2.1, "C");
    capsule(cv, e, wr, 1.9, "C");
    capsule(cv, [wr[0] + s * Math.sin(rad(fa)) * 1.5, wr[1] + Math.cos(rad(fa)) * 1.5], [wr[0] + s * Math.sin(rad(fa)) * 2.5, wr[1] + Math.cos(rad(fa)) * 2.5], 1.6, "S");
  };
  // shoulders, rounded
  capsule(cv, [cx - 7.5, sh + 1], [cx + 7.5, sh + 1], 1.6, "C");
  arm(-1, o.armL ?? { a: 6, b: -2 });
  arm(1, o.armR ?? { a: 6, b: -2 });
  // neck and the high collar standing up around it
  capsule(cv, [cx, sh], [cx, sh - 3], 1.8, "s");
  poly(cv, [[cx - 5.5, sh + 1], [cx - 3, sh + 1], [cx - 2.8, sh - 3.5], [cx - 4.8, sh - 2.5]], "C");
  poly(cv, [[cx + 5.5, sh + 1], [cx + 3, sh + 1], [cx + 2.8, sh - 3.5], [cx + 4.8, sh - 2.5]], "C");
  const g = frontHead(o.head ?? "normal");
  stamp(cv, g, cx - 5, Math.round(sh - 3 - g.length + 1));
  return finish(cv).map((r) => r.join(""));
}

/* ------------------------------------------------------------ PORTRAIT -- */

/**
 * Head-and-shoulders portrait, 48 × 64, for the title screen and HUD. Traced from the reference
 * photo on a measured grid (eyes, nose, moustache, goatee and ears at their photo positions),
 * then dressed in the trench coat.
 */
export const PORTRAIT: string[] = [
  "................................................",
  "...................GHHHHHHHHH...................",
  "................GHHHHHhhHHHHHhhH................",
  "..............GHhhHggHgghggHHHhhHH..............",
  ".............GHHHhhhghhhghhhghHhhHHH............",
  "............GHHHHHhhHHHHHhhHHHHHhhHHH...........",
  "...........GhHHHHHhhHHHHHhhHHHHHhhHHHH..........",
  "...........GhhHHHHHhhHHHHHhhHHHHHhhHHHH.........",
  "...........GHhhHHHHHhhHHHHHhhHHHHHhhHHH.........",
  "...........GHHhhHHHHHhhHHHHHhhHHHHHhhHHH........",
  "...........GHHHhhHHHHHhhHHHHHhhHHHHHhhHH........",
  "...........GHHHhhHHHHHhhHHHHHhhHHHHHhhHH........",
  "...........GHHHHhSSSSsHhhHHHHHhhHHHHHhhH........",
  "...........GHHHHSSLLLLLSsHHHHHHHHhHHHHHH........",
  "...........GHHHHSSLLLLLLSSSsHHHHHHhHHHH.........",
  "............GHHHSSSLLLLSSSSSSsHhHHHhHHH.........",
  "............GHHSSSSSSSSSSSSSSSsHhHHHHHH.........",
  "............GHHSSMMMMMSSSSSMMMMsHhHHHH..........",
  ".............GHSMSSSSSsSSSsSSSSSsHhHHH..........",
  ".............GHSSSSMMMSSSSSMMMSSsHHhH...........",
  ".............GHSSSweewSSLSSweewSsHHHH...........",
  ".............GHSSSsssssSLSSsssssshHH............",
  "............SSSSSSLLLSsSLSSSSSSsHHHH............",
  "...........SssLSSLLLLSsSLSSSSSSsssss............",
  "...........SDsLSsLLLSSsSLSSSSSSsssDs............",
  "...........SDsSSsSLSSSsLLLsSSSSsssDs............",
  "............ssSSsSSSSSDsSsDSSSss.sDs............",
  "............ssSSsSSSSSsssssSSSss.sD.............",
  ".............SSSsSSSMMMMnMMMMSss.ss.............",
  "..............SSsSSMMnnnnnnnMMss.s..............",
  ".................sSMSmmmLmmmSMD.................",
  ".................sSSSSssMssSSSD.................",
  "..................sSSLSMMSSSSD..................",
  "...................sSsMMMMsSD...................",
  "....................sSMMMMSD....................",
  ".....................sSMMSD.....................",
  "................kCC.ssSMMDss.CCk................",
  "................kCC.sssSMsss.CCk................",
  "................kCC.DDDDDDDD.CCk................",
  "...............kCCC.DDDDDDDD.CCCk...............",
  "...............kCCCttttttttttCCCk...............",
  "...............kCCCTTTTTTTTTTCCCk...............",
  "..............kCrCCTTTTTTTTTTCCCCk..............",
  ".............rkCCCCTTTTTTTTTTCCCCkCC............",
  "..........rkkkkCCCCTTTTTTTTTTCCCCkCkkkC.........",
  ".......rkkkCCkCCCCCTTTTTTTTTTCCCCCkCCCkkkC......",
  ".....rkkkCCCCkCCCCCTTTTTTTTTTCCCCCkCCCCCkkkC....",
  "...rkkkCCCCCCCCCCCCkTTTTTTTTkCCCCCCCCCCCCCkkkC..",
  "..rkkkCCCCCCCCCCCCCkTTTTTTTTkCCCCCCCCCCCCCCkkkC.",
  ".rkkkCCCCCCCCCCCCCCCkTTTTTTkCCCCCCCCCCCCCCCCkkkC",
  "rkkkCCCCCCCCCCCCCCCCkTTTTTTkCCCCCCCCCCCCCCCCkkkC",
  "rkkkCCCCCCCCCCCCCCCCkTTTTTTkCCCCCCCCCCCCCCCCkkkC",
  "rCCCCCCCccCCCCCCCCCCCkTTTTkCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCkTTTTkCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCCkTTkCCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCCkTTkCCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCCCCCCCCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCCCCCCCCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCCCCCCCCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCCCCCCCCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCCCCCCCCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCCCCCCCCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCCCCCCCCCCCCCCCCCCccCCCCCCCC",
  "rCCCCCCCccCCCCCCCCCCCCCCCCCCCCCCCCCCCCccCCCCCCCC",
];

/* ---------------------------------------------------------- ANIMATIONS -- */

const STAND: Pose = {
  lean: 3,
  near: { a: 3, b: 3 },
  far: { a: -4, b: 2 },
  armNear: { a: -3, b: 8 },
  armFar: { a: 6, b: 10 },
  flare: 6,
};
const pose = (o: Partial<Pose>): Pose => ({ ...STAND, ...o });

/** Run cycle, near leg; the far leg is the same cycle half a stride later. [thigh, knee, toe] */
const STRIDE: [number, number, number][] = [
  [34, 8, -10], // reach and contact
  [18, 26, 0], // absorb
  [-2, 18, 0], // pass under the hips
  [-24, 10, 10], // push
  [-34, 38, 30], // toe-off
  [-12, 96, 25], // heel kicks up
  [22, 104, 10], // knee drives through
  [44, 56, -5], // reach
];
const BOB = [0, 0, 0, 1, 2, 1, 0, 0];

function runFrame(i: number): Pose {
  const [na, nb, nt] = STRIDE[i];
  const [fa, fb, ft] = STRIDE[(i + 4) % 8];
  return {
    lean: 12,
    near: { a: na, b: nb },
    far: { a: fa, b: fb },
    toeNear: nt,
    toeFar: ft,
    armNear: { a: -na * 0.95 - 4, b: 88 },
    armFar: { a: -fa * 0.95 - 4, b: 88 },
    flare: 34 + 8 * Math.sin((i / 8) * Math.PI * 4),
    wave: Math.sin((i / 8) * Math.PI * 4 + 1),
    air: BOB[i],
  };
}

export const ANIMS = {
  idle: [
    pose({}),
    pose({ armNear: { a: -2, b: 9 }, flare: 8, wave: 0.4 }),
    pose({ armNear: { a: -2, b: 9 }, flare: 9, wave: 0.8, head: "blink" }),
    pose({ flare: 7, wave: 0.3 }),
  ],
  run: STRIDE.map((_, i) => runFrame(i)),
  jump: [
    pose({ lean: 14, near: { a: -22, b: 6 }, far: { a: 42, b: 70 }, toeNear: 30, armNear: { a: 104, b: 20 }, armFar: { a: -40, b: 30 }, flare: 18 }),
    pose({ lean: 10, near: { a: 72, b: 104 }, far: { a: 48, b: 112 }, armNear: { a: 120, b: 30 }, armFar: { a: -55, b: 40 }, flare: 14, wave: -1, air: 8 }),
    pose({ lean: 6, near: { a: 58, b: 68 }, far: { a: 18, b: 90 }, armNear: { a: 82, b: 40 }, armFar: { a: -72, b: 30 }, flare: 52, wave: 0.6, air: 10 }),
    pose({ lean: 4, near: { a: 24, b: 18 }, far: { a: -6, b: 40 }, toeNear: 20, toeFar: 20, armNear: { a: 112, b: 20 }, armFar: { a: -112, b: 20 }, flare: 74, wave: 1, air: 6 }),
  ],
  land: [
    pose({ lean: 26, near: { a: 62, b: 112 }, far: { a: 30, b: 104 }, armNear: { a: 40, b: 30 }, armFar: { a: -34, b: 30 }, flare: 22, wave: -1 }),
    pose({ lean: 16, near: { a: 38, b: 70 }, far: { a: 10, b: 62 }, armNear: { a: 20, b: 40 }, armFar: { a: -20, b: 40 }, flare: 16 }),
    pose({ lean: 9, near: { a: 14, b: 24 }, far: { a: -6, b: 20 }, armNear: { a: 6, b: 50 }, armFar: { a: -8, b: 50 }, flare: 12 }),
  ],
  slide: [
    pose({ hipX: 26, lean: -30, near: { a: 54, b: 24 }, far: { a: 36, b: 56 }, armNear: { a: 64, b: 36 }, armFar: { a: -34, b: 10 }, flare: 56 }),
    pose({ hipX: 24, lean: -52, near: { a: 76, b: 6 }, far: { a: 58, b: 58 }, toeNear: -24, armNear: { a: 66, b: 44 }, armFar: { a: -16, b: 6 }, flare: 80, wave: -0.6 }),
    pose({ hipX: 24, lean: -52, near: { a: 76, b: 6 }, far: { a: 58, b: 58 }, toeNear: -24, armNear: { a: 70, b: 40 }, armFar: { a: -16, b: 6 }, flare: 84, wave: 0.6 }),
    pose({ hipX: 24, lean: -50, near: { a: 74, b: 8 }, far: { a: 56, b: 60 }, toeNear: -24, armNear: { a: 66, b: 44 }, armFar: { a: -16, b: 6 }, flare: 82, wave: 0 }),
  ],
  hit: [
    pose({ lean: -18, near: { a: 22, b: 20 }, far: { a: -18, b: 30 }, armNear: { a: 120, b: 20 }, armFar: { a: -130, b: 20 }, flare: 20, head: "hurt", air: 3 }),
    pose({ lean: -28, near: { a: 30, b: 34 }, far: { a: -8, b: 44 }, armNear: { a: 100, b: 40 }, armFar: { a: -110, b: 30 }, flare: 8, wave: 1, head: "hurt", air: 5 }),
    pose({ lean: -6, near: { a: 18, b: 36 }, far: { a: -10, b: 30 }, armNear: { a: 30, b: 50 }, armFar: { a: -24, b: 50 }, flare: 14, head: "hurt" }),
  ],
} satisfies Record<string, Pose[]>;

/** Victory faces the camera: shades on, a fist pump. */
export const VICTORY: FrontPose[] = [
  { head: "shades", armR: { a: 40, b: 120 }, armL: { a: 8, b: -2 } },
  { head: "shades", armR: { a: 150, b: 20 }, armL: { a: 8, b: -2 }, wave: 1 },
  { head: "shades", armR: { a: 168, b: 4 }, armL: { a: 14, b: 0 }, wave: -1, air: 3 },
  { head: "shades", armR: { a: 160, b: 12 }, armL: { a: 8, b: -2 }, wave: 0.5 },
];

export type AnimName = keyof typeof ANIMS;
export const SHEET_ROWS = Object.keys(ANIMS) as AnimName[];
export const SHEET_COLS = Math.max(...SHEET_ROWS.map((k) => ANIMS[k].length));
