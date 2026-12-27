/**
 * Nelbin as a cut-paper figure: tall, slim, black roll-neck, hair swept across the forehead, moustache and goatee.
 * The two heads are traced in the coordinates of public/photos/profile.jpg (1050 x 1400), so the features sit where they do
 * in the photo. Skin was sampled from the photo's mid tones. Never lighten it.
 *
 * Everything is plain path data, so the same figure is drawn as SVG on the page and on the canvas in the game.
 * No imports: `node scripts/figure.mts out.png` draws a review sheet.
 * Units: the ground is y = 0, up is negative, and the figure stands about 218 tall and faces right.
 */
export interface Shape { d: string; fill: string; m?: Mat; line?: number }
export type Mat = [number, number, number, number, number, number];
type P = [number, number];

export const INK = "#1c1b1f";
const C = {
  hair: "#121116", shine: "#2e2c36",
  skin: "#a9694a", skinLo: "#874d35", skinHi: "#bd7c5b",
  dark: "#17110f", white: "#efe3d8", lip: "#b4695f",
  knit: "#222126", knitLo: "#161519", rib: "#35333b",
  denim: "#3f4f73", denimLo: "#303d5b",
  shoe: "#ff5b1f", shoeLo: "#cf4312", sole: "#fbf6ee",
};

const rad = (d: number) => (d * Math.PI) / 180;
/** Angles are measured from straight down, positive to the front. */
const dir = (d: number): P => [Math.sin(rad(d)), Math.cos(rad(d))];
const add = (p: P, q: P, k = 1): P => [p[0] + q[0] * k, p[1] + q[1] * k];
const f = (n: number) => Math.round(n * 100) / 100;

/** A limb: a capsule that is `r1` thick at one end and `r2` at the other. */
function limb(a: P, b: P, r1: number, r2: number): string {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
  return `M${f(a[0] + nx * r1)} ${f(a[1] + ny * r1)}L${f(b[0] + nx * r2)} ${f(b[1] + ny * r2)}A${r2} ${r2} 0 0 0 ${f(b[0] - nx * r2)} ${f(b[1] - ny * r2)}L${f(a[0] - nx * r1)} ${f(a[1] - ny * r1)}A${r1} ${r1} 0 0 0 ${f(a[0] + nx * r1)} ${f(a[1] + ny * r1)}Z`;
}
const at = (p: P, deg = 0, s = 1): Mat => { const c = Math.cos(rad(deg)) * s, n = Math.sin(rad(deg)) * s; return [f(c * 1e3) / 1e3, f(n * 1e3) / 1e3, f(-n * 1e3) / 1e3, f(c * 1e3) / 1e3, f(p[0]), f(p[1])]; };

/* ------------------------------------------------------------------ HEADS -- */
const K = 0.068; // photo pixels to figure units
/** Head paths are in photo coordinates, moved so that the top of the neck (520, 700) is the origin. */
function headMat(p: P, deg: number): Mat {
  const [a, b, c, d] = [Math.cos(rad(deg)) * K, Math.sin(rad(deg)) * K, -Math.sin(rad(deg)) * K, Math.cos(rad(deg)) * K];
  return [a, b, c, d, p[0] - (a * 520 + c * 690), p[1] - (b * 520 + d * 690)].map((n) => Math.round(n * 1e4) / 1e4) as Mat;
}

export type Mood = "calm" | "blink" | "ouch" | "grin";

/** Facing the camera, as in the photo. `look` moves the features a little, so the head seems to turn. */
function frontHead(mood: Mood, look: number): Omit<Shape, "m">[] {
  const x = look * 16;
  const s = (n: number) => f(n + x);
  const e = (n: number) => f(n + x * 1.7);
  const eye = (cx: number, cy: number): Omit<Shape, "m">[] => mood === "blink"
    ? [{ d: `M${s(cx - 32)} ${cy}Q${s(cx)} ${cy + 16} ${s(cx + 32)} ${cy}`, fill: C.dark, line: 11 }]
    : [
        { d: `M${s(cx - 34)} ${cy + 4}Q${s(cx - 4)} ${cy - 24} ${s(cx + 34)} ${cy + 4}Q${s(cx)} ${cy + 22} ${s(cx - 34)} ${cy + 4}Z`, fill: C.white },
        { d: `M${e(cx - 15)} ${cy}a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z`, fill: C.dark },
        { d: `M${s(cx - 35)} ${cy + 3}Q${s(cx - 4)} ${cy - 26} ${s(cx + 35)} ${cy + 2}`, fill: C.dark, line: 8 },
      ];
  return [
    { d: "M392 470C360 440 326 456 330 494C334 540 356 578 394 572Z", fill: C.skinLo },
    { d: "M664 486C688 470 708 480 703 514C698 556 676 594 646 588Z", fill: C.skinLo },
    { d: "M392 270C378 400 380 500 396 578C408 640 452 700 520 706C586 700 634 646 654 580C680 520 694 440 684 350L600 270Z", fill: C.skin },
    { d: "M640 420C652 500 640 590 596 652C570 686 548 700 520 706C586 700 634 646 654 580C672 510 678 430 672 380Z", fill: C.skinLo },
    { d: `M${s(519)} 440C${s(508)} 480 ${s(486)} 510 ${s(490)} 526C${s(504)} 544 ${s(548)} 546 ${s(565)} 528C${s(566)} 512 ${s(552)} 480 ${s(546)} 444Z`, fill: C.skinHi },
    { d: `M${s(492)} 528Q${s(528)} 548 ${s(564)} 529`, fill: C.skinLo, line: 9 },
    ...eye(457, 428), ...eye(603, 435),
    { d: `M${s(404)} 402C${s(428)} 376 ${s(470)} 370 ${s(508)} 388L${s(506)} 402C${s(470)} 392 ${s(436)} 394 ${s(404)} 402Z`, fill: C.dark },
    { d: `M${s(562)} 398C${s(590)} 382 ${s(630)} 384 ${s(660)} 416C${s(630)} 404 ${s(596)} 402 ${s(564)} 410Z`, fill: C.dark },
    mood === "ouch"
      ? { d: `M${s(496)} 596a27 20 0 1 0 54 0a27 20 0 1 0 -54 0Z`, fill: "#5b211c" }
      : { d: `M${s(476)} 578Q${s(524)} 594 ${s(574)} 578Q${s(556)} 612 ${s(524)} 611Q${s(494)} 611 ${s(476)} 578Z`, fill: C.lip },
    { d: `M${s(444)} 580C${s(450)} 556 ${s(486)} 540 ${s(524)} 550C${s(560)} 542 ${s(600)} 556 ${s(606)} 582C${s(588)} 590 ${s(558)} 578 ${s(524)} 579C${s(490)} 576 ${s(464)} 588 ${s(444)} 580Z`, fill: C.dark },
    { d: `M${s(508)} 622Q${s(524)} 616 ${s(540)} 622L${s(544)} 646C${s(566)} 648 ${s(580)} 650 ${s(584)} 654C${s(574)} 690 ${s(548)} 704 520 706C${s(486)} 704 ${s(462)} 684 ${s(456)} 654C${s(474)} 660 ${s(492)} 656 ${s(504)} 646Z`, fill: C.dark },
    { d: "M372 474C346 420 306 330 324 278C340 206 404 146 492 144C596 144 668 188 714 262C756 330 764 402 728 440C708 458 690 472 682 488C684 456 680 424 670 398C620 392 556 368 506 318C470 300 432 302 410 336C392 376 386 430 380 474Z", fill: C.hair },
    { d: "M400 236C452 192 560 206 640 290C676 330 700 366 706 410M430 272C500 246 580 300 660 366M372 262C356 300 356 350 368 400", fill: C.shine, line: 9 },
  ];
}

/** Turned towards the right, for walking and running. */
function sideHead(mood: Mood): Omit<Shape, "m">[] {
  const eye: Omit<Shape, "m">[] = mood === "blink"
    ? [{ d: "M566 440Q590 454 616 438", fill: C.dark, line: 11 }, { d: "M668 438Q680 448 692 436", fill: C.dark, line: 10 }]
    : [
        { d: "M562 440Q590 412 620 440Q592 460 562 440Z", fill: C.white },
        { d: "M584 437a14 15 0 1 0 28 0a14 15 0 1 0 -28 0Z", fill: C.dark },
        { d: "M560 440Q590 410 622 440", fill: C.dark, line: 9 },
        { d: "M664 438Q682 416 696 436Q682 454 664 438Z", fill: C.white },
        { d: "M674 435a10 13 0 1 0 20 0a10 13 0 1 0 -20 0Z", fill: C.dark },
      ];
  return [
    { d: "M430 270C380 440 400 540 436 590C470 654 540 704 606 706C654 700 682 664 690 612C700 590 700 560 700 536C708 500 706 440 700 340L620 270Z", fill: C.skin },
    { d: "M436 590C470 654 540 704 606 706C560 690 500 640 470 570Z", fill: C.skinLo },
    { d: "M640 440C652 480 640 512 646 530C664 548 704 552 728 534C738 520 716 490 700 446Z", fill: C.skinHi },
    { d: "M646 532Q684 554 724 537", fill: C.skinLo, line: 9 },
    ...eye,
    { d: "M540 408C568 380 604 378 634 396L632 410C600 398 570 400 540 408Z", fill: C.dark },
    { d: "M660 400Q684 384 708 404L704 414Q682 402 662 412Z", fill: C.dark },
    mood === "ouch"
      ? { d: "M630 600a26 19 0 1 0 52 0a26 19 0 1 0 -52 0Z", fill: "#5b211c" }
      : mood === "grin"
        ? { d: "M600 580Q650 594 698 580Q690 618 650 618Q614 616 600 580Z", fill: C.white }
        : { d: "M604 578Q654 598 702 576Q692 613 658 613Q624 613 604 578Z", fill: C.lip },
    { d: "M568 580C580 556 616 544 660 553C688 545 712 556 716 576C702 586 684 579 658 581C626 579 594 590 568 580Z", fill: C.dark },
    { d: "M640 624Q658 618 674 624L676 648C688 648 692 650 692 654C684 690 652 710 606 708C580 706 562 692 552 670C584 668 622 664 636 648Z", fill: C.dark },
    { d: "M470 470C440 440 402 456 408 500C414 546 440 584 474 574Z", fill: C.skin },
    { d: "M456 486C436 474 424 490 430 512C436 532 446 546 456 552", fill: C.skinLo, line: 9 },
    { d: "M430 574C392 560 356 500 340 430C312 340 336 230 410 178C492 126 624 132 700 196C764 244 790 318 770 372C758 396 738 402 716 396C664 392 604 366 566 322C540 330 520 370 508 420C502 450 494 466 482 482C470 452 432 440 410 464C398 500 412 540 440 586Z", fill: C.hair },
    { d: "M420 246C500 186 620 206 712 320M452 288C520 250 590 280 690 356M378 300C364 350 372 410 392 450", fill: C.shine, line: 9 },
  ];
}

/* ------------------------------------------------------------------- BODY -- */
const THIGH = 53, SHIN = 50, TORSO = 60, UPPER = 34, FORE = 31, NECK = 13;

export type Bend = [number, number]; // angle of the upper part, bend at the joint
export interface Pose {
  lean: number;
  near: Bend; far: Bend; // thigh, knee (the shin swings back)
  toe?: [number, number];
  armNear: Bend; armFar: Bend; // shoulder, elbow (the forearm swings forward)
  nod?: number;
  mood?: Mood;
  /** Height above the ground. */
  air?: number;
}
export interface Drawn { shapes: Shape[]; handNear: P; handFar: P; shoulder: P; hip: P }

function shoe(ankle: P, deg: number, lo: boolean): Shape[] {
  const m = at(ankle, deg);
  return [
    { d: "M-6.4 -5C-7.4 0 -7.4 4 -6.6 7L16.5 7C17 3.4 14 1.6 9.5 0.6C6.4 -0.4 5.2 -2.6 4.8 -5Z", fill: lo ? C.shoeLo : C.shoe, m },
    { d: "M-6.9 5.6L16.6 5.6Q17.4 8.6 15 8.8L-5.6 8.8Q-7.4 8.6 -6.9 5.6Z", fill: C.sole, m },
  ];
}

export function drawSide(p: Pose): Drawn {
  const joints = (hip: P, b: Bend, toe = 0) => {
    const knee = add(hip, dir(b[0]), THIGH), a = b[0] - b[1], ankle = add(knee, dir(a), SHIN);
    // the sole's angle: flat when the shin is upright, lifting with it
    const foot = Math.max(-28, Math.min(80, -a * 0.75 + toe));
    const c = Math.cos(rad(foot)), s = Math.sin(rad(foot));
    const low = Math.max(ankle[1] + -6 * s + 8.8 * c, ankle[1] + 15 * s + 8.8 * c);
    return { knee, ankle, foot, low };
  };
  const probe = Math.max(joints([0, 0], p.near, p.toe?.[0]).low, joints([0, 0], p.far, p.toe?.[1]).low);
  const hip: P = [0, -probe - (p.air ?? 0)];
  const near = joints(hip, p.near, p.toe?.[0]), far = joints(hip, p.far, p.toe?.[1]);
  const up: P = [Math.sin(rad(p.lean)), -Math.cos(rad(p.lean))], fw: P = [-up[1], up[0]];
  const on = (o: P, x: number, y: number): P => [o[0] + fw[0] * x + up[0] * y, o[1] + fw[1] * x + up[1] * y];
  const shoulder = on(hip, 0, TORSO - 7), neck = on(hip, 1.5, TORSO);
  const top = on(neck, 2.5, NECK);

  const arm = (b: Bend, from: P, cloth: string, skin: string) => {
    const e = add(from, dir(b[0]), UPPER), w = add(e, dir(b[0] + b[1]), FORE), h = add(w, dir(b[0] + b[1]), 5);
    const out: Shape[] = [{ d: limb(w, h, 3.1, 3.7), fill: skin }, { d: limb(from, e, 6.2, 5), fill: cloth }, { d: limb(e, w, 5, 4), fill: cloth }];
    return { out, h };
  };
  const leg = (j: typeof near, cloth: string, lo: boolean): Shape[] => [
    ...shoe(j.ankle, j.foot, lo),
    { d: limb(hip, j.knee, 8.2, 6.2), fill: cloth }, { d: limb(j.knee, j.ankle, 6.2, 4.9), fill: cloth },
  ];
  const a1 = arm(p.armFar, on(shoulder, 2.5, 0), C.knitLo, C.skinLo), a2 = arm(p.armNear, on(shoulder, -2, 0), C.rib, C.skin);
  const pt = (x: number, y: number) => { const q = on(hip, x, y); return `${f(q[0])} ${f(q[1])}`; };
  const hm = headMat(top, p.lean * 0.45 + (p.nod ?? 0));
  const shapes: Shape[] = [
    ...a1.out,
    ...leg(far, C.denimLo, true), ...leg(near, C.denim, false),
    { d: `M${pt(-9, -3)}C${pt(-10, 18)} ${pt(-13, 40)} ${pt(-10, 54)}Q${pt(-7, 61)} ${pt(0, 62)}Q${pt(9, 61)} ${pt(11, 50)}C${pt(12, 38)} ${pt(9, 16)} ${pt(9, -3)}Q${pt(0, -6)} ${pt(-9, -3)}Z`, fill: C.knit },
    { d: `M${pt(-9.2, 0.5)}Q${pt(0, -2.5)} ${pt(9.2, 0.5)}`, fill: C.rib, line: 1.4 },
    { d: limb(on(neck, 1.2, 5), on(neck, 2.5, NECK + 3), 5.6, 5.4), fill: C.skinLo },
    { d: `M${pt(-7.5, TORSO - 5)}L${pt(-6.4, TORSO + 9.5)}Q${pt(1.6, TORSO + 5)} ${pt(9.6, TORSO + 8)}L${pt(9.8, TORSO - 5)}Z`, fill: C.knit },
    { d: `M${pt(-6.4, TORSO + 2.5)}Q${pt(2, TORSO - 2.5)} ${pt(9, TORSO + 0.5)}`, fill: C.rib, line: 1.3 },
    ...sideHead(p.mood ?? "calm").map((s) => ({ ...s, m: hm })),
    ...a2.out,
  ];
  return { shapes, handNear: a2.h, handFar: a1.h, shoulder, hip };
}

/** Sitting on an edge and facing the camera: y = 0 is the edge, the shins hang below it. `swing` is each foot's angle. */
export function drawSit(o: { swing: [number, number]; look?: number; mood?: Mood; nod?: number }): Shape[] {
  const top: P = [0, -TORSO - NECK - 1];
  const leg = (s: -1 | 1, a: number): Shape[] => {
    const k: P = [s * 15, 0], n = add(k, dir(a - s * 7), SHIN - 5);
    return [
      { d: limb(n, add(n, dir(a), 3), 5.4, 7), fill: C.shoe }, { d: limb(add(n, dir(a), 5), add(n, dir(a), 6.4), 7, 7), fill: C.sole },
      { d: limb(add(n, dir(a), 1.4), add(n, dir(a), 4.4), 6.4, 6.6), fill: C.shoe },
      { d: limb(k, n, 7.4, 5.2), fill: s < 0 ? C.denim : C.denimLo }, { d: limb([s * 7, -8], k, 9, 8.6), fill: s < 0 ? C.denim : C.denimLo },
    ];
  };
  const arm = (s: -1 | 1): Shape[] => {
    const a: P = [s * 16, -TORSO + 9], e: P = [s * 24.5, -26], w: P = [s * 23, -3];
    return [{ d: limb(w, [s * 24, 0], 3.4, 3.8), fill: s < 0 ? C.skin : C.skinLo }, { d: limb(a, e, 6.2, 5), fill: C.rib }, { d: limb(e, w, 5, 4), fill: C.rib }];
  };
  return [
    ...arm(-1), ...arm(1),
    { d: `M-14 -5C-13 -24 -17 -36 -20.5 -47Q-21 -56 -8 -${TORSO + 1}L8 -${TORSO + 1}Q21 -56 20.5 -47C17 -36 13 -24 14 -5Q0 1 -14 -5Z`, fill: C.knit },
    ...leg(1, o.swing[1]), ...leg(-1, o.swing[0]),
    { d: limb([0, -TORSO - 5], [0, -TORSO - NECK - 2], 6.6, 6.4), fill: C.skinLo },
    { d: `M-10 -${TORSO - 4}L-9.4 -${TORSO + 7}Q0 -${TORSO + 2} 9.4 -${TORSO + 7}L10 -${TORSO - 4}Q0 -${TORSO - 12} -10 -${TORSO - 4}Z`, fill: C.knit },
    { d: `M-10 -${TORSO - 3}Q0 -${TORSO - 9} 10 -${TORSO - 3}`, fill: C.rib, line: 1.3 },
    ...frontHead(o.mood ?? "calm", o.look ?? 0).map((s) => ({ ...s, m: headMat(top, o.nod ?? 0) })),
  ];
}

/* ------------------------------------------------------------------ MOVES -- */
type Key = [number, number, number]; // thigh, knee, toe
const RUN: Key[] = [[32, 10, -6], [16, 24, 0], [-3, 16, 0], [-22, 12, 14], [-32, 40, 24], [-10, 92, 16], [24, 98, 0], [42, 52, -6]];
const WALK: Key[] = [[22, 4, -6], [13, 12, 0], [1, 5, 0], [-12, 5, 4], [-21, 14, 14], [-14, 46, 14], [6, 52, 0], [21, 22, -8]];
/** A key frame cycle read at any point between 0 and 1. */
function cycle(keys: Key[], t: number): Key {
  const n = keys.length, x = (((t % 1) + 1) % 1) * n, i = Math.floor(x), k = x - i;
  const g = (o: number, c: number) => keys[(i + o + n) % n][c];
  return [0, 1, 2].map((c) => { const [a, b, d, e] = [g(-1, c), g(0, c), g(1, c), g(2, c)]; return b + 0.5 * k * (d - a + k * (2 * a - 5 * b + 4 * d - e + k * (3 * (b - d) + e - a))); }) as Key;
}
export function run(t: number): Pose {
  const a = cycle(RUN, t), b = cycle(RUN, t + 0.5);
  return { lean: 11, near: [a[0], a[1]], far: [b[0], b[1]], toe: [a[2], b[2]], armNear: [-a[0] * 1.05 - 6, 82], armFar: [-b[0] * 1.05 - 6, 82], air: 5 * Math.max(0, Math.sin(t * Math.PI * 4 + 3.6)), nod: Math.sin(t * Math.PI * 4) * 1.5 };
}
export function walk(t: number): Pose {
  const a = cycle(WALK, t), b = cycle(WALK, t + 0.5);
  return { lean: 3, near: [a[0], a[1]], far: [b[0], b[1]], toe: [a[2], b[2]], armNear: [-a[0] * 0.9 - 2, 14], armFar: [-b[0] * 0.9 - 2, 14], nod: Math.sin(t * Math.PI * 4) };
}
export const stand = (t = 0): Pose => ({ lean: 1 + Math.sin(t) * 0.5, near: [5, 3], far: [-5, 1], armNear: [-2, 10], armFar: [6, 12] });
export const jump = (rising: boolean): Pose => rising
  ? { lean: 9, near: [66, 88], far: [-8, 46], toe: [8, 26], armNear: [-30, 70], armFar: [70, 50] }
  : { lean: 5, near: [34, 26], far: [-10, 54], toe: [-6, 16], armNear: [-40, 50], armFar: [96, 30] };
export const mix = (a: Pose, b: Pose, k: number): Pose => {
  const l = (x: number, y: number) => x + (y - x) * k, two = (x: Bend, y: Bend): Bend => [l(x[0], y[0]), l(x[1], y[1])];
  return { lean: l(a.lean, b.lean), near: two(a.near, b.near), far: two(a.far, b.far), toe: two(a.toe ?? [0, 0], b.toe ?? [0, 0]), armNear: two(a.armNear, b.armNear), armFar: two(a.armFar, b.armFar), nod: l(a.nod ?? 0, b.nod ?? 0), air: l(a.air ?? 0, b.air ?? 0), mood: b.mood ?? a.mood };
};
