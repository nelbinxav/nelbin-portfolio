/**
 * Nelbin, as a 24 × 32 pixel-art sprite. Every frame is composed from the same parts
 * (head, hoodie, arms, legs), so proportions and colours cannot drift between frames.
 * A dark outline is added programmatically after composition.
 *
 * This file has no imports, so `node scripts/sprite-sheet.mts` can read it directly and
 * export the same frames as a transparent PNG sheet (public/game/nelbin-sprites.png).
 */

export const FRAME_W = 24;
export const FRAME_H = 32;

/** One character per colour. "." is transparent. */
export const PALETTE: Record<string, string> = {
  K: "#141318", // hair
  k: "#38333f", // hair highlight
  S: "#a8653f", // skin
  s: "#83492b", // skin shadow
  l: "#c27f56", // skin light
  E: "#1b1311", // eyes, brows
  M: "#211612", // moustache, goatee
  m: "#6b3222", // mouth
  B: "#2b2d35", // hoodie
  D: "#1a1b20", // hoodie shadow
  L: "#41444f", // hoodie light
  W: "#ece8dc", // drawstrings, shoes
  O: "#ff5b1f", // brand orange accents
  P: "#3b4250", // trousers
  p: "#282d38", // trousers shadow
  X: "#0d0d10", // outline
  w: "#fffaf0", // sparkle
};

type Grid = string[];

/* ----------------------------------------------------------------- HEAD -- */
// 13 wide × 14 tall, facing right. Side-swept fringe falls over the right brow;
// thin moustache, pointed goatee, ear on the left of the face.
const HEAD: Grid = [
  ".....KKKKK...",
  "...KKKKKKKKK.",
  "..KKKkkKKKKKK",
  ".KKKKKKkkKKKK",
  "KKKKKKKKKkkKK",
  "KKKKKKSSKKKkK",
  "KKKKSSSSSSKKK",
  "KKKSSSEESSSEK",
  "KKSsSSSESSSES",
  ".KSsSSSSSSSSl",
  "..KSSSSMMMMS.",
  "...sSSSMmmM..",
  "....sSSSMM...",
  ".....ssSM....",
];

function headVariant(kind: "normal" | "blink" | "smile" | "hurt" | "down"): Grid {
  const h = HEAD.slice();
  const set = (r: number, c: number, ch: string) => (h[r] = h[r].slice(0, c) + ch + h[r].slice(c + 1));
  if (kind === "blink") { set(8, 7, "s"); set(8, 11, "s"); }
  if (kind === "smile") { set(11, 7, "m"); set(11, 8, "w"); set(11, 9, "w"); set(11, 10, "m"); }
  if (kind === "hurt") { set(7, 6, "S"); set(6, 7, "E"); set(7, 7, "E"); set(11, 8, "m"); set(11, 9, "m"); set(12, 8, "m"); set(12, 9, "m"); }
  if (kind === "down") { set(8, 7, "s"); set(8, 11, "s"); set(7, 6, "S"); set(8, 6, "E"); }
  return h;
}

/* --------------------------------------------------------------- HOODIE -- */
// 12 wide × 9 tall. Orange tips on the drawstrings tie him to the site palette.
const TORSO: Grid = [
  "...DLLLLLD..",
  "..DBBBLLLBB.",
  ".DBBBBBWBWB.",
  ".DBBBBBWBWB.",
  ".DBBBBBOBOB.",
  ".DBBBBBBBBB.",
  ".DBBDDDDDBB.",
  ".DBBBBBBBBB.",
  "..DDDDDDDD..",
];

/* ----------------------------------------------------------------- ARMS -- */
const ARM_SIDE: Grid = [".L", "LL", "LB", "LB", "LB", "LB", "SS"];
const ARM_FWD: Grid = ["L....", "LL...", ".LLLS", "..LSS"];
const ARM_BACK: Grid = ["..D", ".DD", "DD.", "Ss."];
const ARM_UP: Grid = ["....SS", "....SS", "...LL.", "...LL.", "..LL..", ".LL...", "LB....", "B....."];
const ARM_OUT: Grid = ["LLLSS", "LL..."];
const ARM_BACK_UP: Grid = ["sS....", "sS....", ".DD...", ".DD...", "..DD..", "...DD.", "....DD"];
const HOOD: Grid = ["DLL..", "DLLL."];
const ARM_LIMP: Grid = ["L.", "LL", ".LL", "..SS"];

/* ----------------------------------------------------------------- LEGS -- */
// 13 wide × 7 tall. Lower-case p is the far leg, so the stride reads in silhouette.
const LEGS = {
  stand: [
    "..pPPPPPPP...",
    "..pPPP.PPP...",
    "..pPP..PPP...",
    "..pPP..PPP...",
    "..pPP..PPP...",
    "..WWWW.WWWWW.",
    "..OOOO.OOOOO.",
  ],
  runA: [
    "...PPPPPPP...",
    "..pppPPPPPP..",
    ".ppp....PPP..",
    "ppp......PPP.",
    "Wp........PPW",
    "WW.......WWWW",
    "O........OOOO",
  ],
  runB: [
    "...PPPPPPP...",
    "...ppPPPP....",
    "...pp.PPP....",
    "..pp..PPPP...",
    "..Wpp..PPWWW.",
    "..WW...PPOOO.",
    "..O....WWW...",
  ],
  runC: [
    "...PPPPPPP...",
    "....pPPPPP...",
    "....ppPPPPP..",
    "...pp...PPWW.",
    "...pp...OOO..",
    "..WWW........",
    "..OOO........",
  ],
  tuck: [
    "..pPPPPPPPP..",
    ".ppPPPPPPPPP.",
    ".pp....PPPPWW",
    "WWW......OOO.",
    "OOO..........",
    ".............",
    ".............",
  ],
  fall: [
    "..pPPPPPPP...",
    "..pPP..PPP...",
    ".ppP....PPP..",
    ".pp......PP..",
    "WWW.....WWWW.",
    "OOO.....OOOO.",
    ".............",
  ],
  squat: [
    ".............",
    ".............",
    "..pPPPPPPPP..",
    ".pPPP..PPPPP.",
    ".pP......PPP.",
    "WWWW....WWWWW",
    "OOOO....OOOOO",
  ],
  sit: [
    ".............",
    ".............",
    ".............",
    "..pPPPPPPPPPP",
    "..pPPPPPPPPWW",
    "..ppppppPPPOO",
    "...........O.",
  ],
} satisfies Record<string, Grid>;

/* ------------------------------------------------------------- COMPOSE -- */
type Stamp = [Grid, number, number];

function compose(stamps: Stamp[]): string[][] {
  const px: string[][] = Array.from({ length: FRAME_H }, () => Array(FRAME_W).fill("."));
  for (const [grid, ox, oy] of stamps) {
    grid.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        const y = oy + r, x = ox + c;
        if (ch !== "." && y >= 0 && y < FRAME_H && x >= 0 && x < FRAME_W) px[y][x] = ch;
      }
    });
  }
  // 1px outline on the transparent pixels that touch the figure.
  const out = px.map((r) => r.slice());
  for (let y = 0; y < FRAME_H; y++)
    for (let x = 0; x < FRAME_W; x++) {
      if (px[y][x] !== ".") continue;
      const n = [px[y - 1]?.[x], px[y + 1]?.[x], px[y][x - 1], px[y][x + 1]];
      if (n.some((v) => v && v !== ".")) out[y][x] = "X";
    }
  return out;
}

/**
 * Body layout in the 24 × 32 frame: head top at y=2, hoodie from y=15, legs from y=24,
 * shoes end on y=30 so the outline sits on y=31 (the ground line).
 */
function body(o: {
  head?: Parameters<typeof headVariant>[0];
  legs: keyof typeof LEGS;
  front?: Grid;
  back?: Grid;
  dy?: number; // whole-body vertical offset (bob, squash)
  frontAt?: [number, number];
  backAt?: [number, number];
}): string[][] {
  const dy = o.dy ?? 0;
  const stamps: Stamp[] = [];
  if (o.back) stamps.push([o.back, o.backAt?.[0] ?? 4, (o.backAt?.[1] ?? 17) + dy]);
  stamps.push([LEGS[o.legs], 5, 24 + (o.legs === "squat" || o.legs === "sit" ? 0 : dy)]);
  stamps.push([TORSO, 5, 15 + dy]);
  stamps.push([HOOD, 5, 14 + dy]);
  stamps.push([headVariant(o.head ?? "normal"), 6, 2 + dy]);
  if (o.front) stamps.push([o.front, o.frontAt?.[0] ?? 11, (o.frontAt?.[1] ?? 17) + dy]);
  return compose(stamps);
}

/* ---------------------------------------------------------- ANIMATIONS -- */
export const ANIMS = {
  idle: [
    body({ legs: "stand", front: ARM_SIDE, frontAt: [12, 17] }),
    body({ legs: "stand", front: ARM_SIDE, frontAt: [12, 17], dy: 1 }),
    body({ legs: "stand", front: ARM_SIDE, frontAt: [12, 17], dy: 1, head: "blink" }),
    body({ legs: "stand", front: ARM_SIDE, frontAt: [12, 17] }),
  ],
  run: [
    body({ legs: "runA", front: ARM_FWD, back: ARM_BACK, dy: 1 }),
    body({ legs: "runB", front: ARM_SIDE, frontAt: [12, 17] }),
    body({ legs: "runC", back: ARM_FWD, backAt: [11, 17], front: ARM_BACK, frontAt: [3, 17], dy: -1 }),
    body({ legs: "runA", back: ARM_FWD, backAt: [11, 17], front: ARM_BACK, frontAt: [3, 17], dy: 1 }),
    body({ legs: "runB", front: ARM_SIDE, frontAt: [12, 17] }),
    body({ legs: "runC", front: ARM_FWD, back: ARM_BACK, dy: -1 }),
  ],
  jump: [body({ legs: "tuck", front: ARM_UP, frontAt: [16, 10], back: ARM_BACK, backAt: [3, 16], dy: -1 })],
  fall: [body({ legs: "fall", front: ARM_OUT, frontAt: [15, 16], back: ARM_BACK_UP, backAt: [2, 10] })],
  land: [body({ legs: "squat", front: ARM_OUT, frontAt: [15, 19], back: ARM_BACK, backAt: [3, 19], dy: 2 })],
  collect: [
    body({ legs: "stand", head: "smile", front: ARM_UP, frontAt: [16, 10], back: ARM_BACK, backAt: [3, 17] }),
    body({ legs: "stand", head: "smile", front: ARM_UP, frontAt: [16, 9], back: ARM_BACK, backAt: [3, 17], dy: -1 }),
  ],
  victory: [
    body({ legs: "stand", head: "smile", front: ARM_UP, frontAt: [16, 10], back: ARM_BACK_UP, backAt: [2, 11] }),
    body({ legs: "squat", head: "smile", front: ARM_UP, frontAt: [16, 11], back: ARM_BACK_UP, backAt: [2, 12], dy: 1 }),
    body({ legs: "tuck", head: "smile", front: ARM_UP, frontAt: [16, 8], back: ARM_BACK_UP, backAt: [2, 9], dy: -2 }),
  ],
  hurt: [body({ legs: "fall", head: "hurt", front: ARM_OUT, frontAt: [15, 15], back: ARM_BACK_UP, backAt: [2, 10] })],
  gameover: [
    body({ legs: "fall", head: "hurt", front: ARM_OUT, frontAt: [15, 15], back: ARM_BACK_UP, backAt: [2, 10] }),
    body({ legs: "squat", head: "hurt", front: ARM_LIMP, frontAt: [13, 19], dy: 3 }),
    body({ legs: "sit", head: "down", front: ARM_LIMP, frontAt: [13, 21], dy: 6 }),
  ],
} satisfies Record<string, string[][][]>;

export type AnimName = keyof typeof ANIMS;

/** Sheet layout: one row per animation, frames left to right. */
export const SHEET_ROWS = Object.keys(ANIMS) as AnimName[];
export const SHEET_COLS = Math.max(...SHEET_ROWS.map((k) => ANIMS[k].length));

/** Paint a pixel grid at (x, y). Used by the game and by the export script (via a shim). */
export function paintGrid(
  fill: (x: number, y: number, color: string) => void,
  grid: string[][] | string[],
  x = 0,
  y = 0,
  palette: Record<string, string> = PALETTE,
) {
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === "." || ch === " ") continue;
      const color = palette[ch];
      if (color) fill(x + c, y + r, color);
    }
  }
}
