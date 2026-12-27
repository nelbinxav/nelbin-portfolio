import type { IconId, PickupKind } from "./levels";

/**
 * Small pixel art for collectibles and module icons. Generic pictograms only:
 * no third-party logos. Tool names are written beside the icons instead.
 */
export const C = {
  paper: "#f3f0e8",
  ink: "#151513",
  orange: "#ff5b1f",
  surface: "#e2ddd0",
  green: "#2f5d50",
  greenLite: "#6fa98f",
  mint: "#a9e4c4",
  amber: "#ffb347",
  red: "#e5484d",
  skin: "#a8653f",
  grey: "#9a958a",
  shadow: "rgba(13,13,16,0.35)",
};

/** 9 × 9 monochrome masks. */
export const ICONS: Record<IconId, string[]> = {
  search: ["..###....", ".#...#...", "#.....#..", "#.....#..", "#.....#..", ".#...#...", "..#####..", "......##.", ".......##"],
  network: ["....#....", "...###...", "....#....", "...#.#...", "..#...#..", ".#.....#.", "###...###", ".#.....#.", "........."],
  plane: ["........#", "......###", "....##.#.", "..##..#..", "##...#...", "..##.#...", "....##...", ".....#...", "........."],
  crm: ["..#####..", ".#.....#.", ".#######.", ".#.....#.", ".#######.", ".#.....#.", "..#####..", ".........", "........."],
  screen: ["#########", "#.......#", "#..#....#", "#..##...#", "#..#....#", "#.......#", "#########", "...###...", "..#####.."],
  bell: ["....#....", "...###...", "..#####..", "..#####..", "..#####..", ".#######.", "#########", "....#....", "........."],
  mail: ["#########", "##.....##", "#.#...#.#", "#..#.#..#", "#...#...#", "#.......#", "#########", ".........", "........."],
  calendar: [".#.....#.", "#########", "#.......#", "#.#.#.#.#", "#.......#", "#.#.#.#.#", "#########", ".........", "........."],
  terminal: ["#########", "#.......#", "#.#.....#", "#..#....#", "#.#..##.#", "#.......#", "#########", ".........", "........."],
  table: ["#########", "#...#...#", "#########", "#...#...#", "#########", "#...#...#", "#########", ".........", "........."],
  sheet: ["######...", "#....##..", "#######..", "#.#.#.#..", "#######..", "#.#.#.#..", "#######..", ".........", "........."],
  funnel: ["#########", ".#######.", "..#####..", "...###...", "...###...", "...###...", "...##....", ".........", "........."],
  cloud: [".........", "...###...", "..#####..", ".########", "#########", "#########", ".#######.", ".........", "........."],
  shield: ["#########", "#.......#", "#...#...#", "#..###..#", ".#..#..#.", "..#...#..", "...###...", ".........", "........."],
  spark: ["....#....", "....#....", "...###...", "#########", "...###...", "....#....", "....#....", ".........", "........."],
  globe: ["..#####..", ".#..#..#.", "#..###..#", "#########", "#..###..#", ".#..#..#.", "..#####..", ".........", "........."],
};

/** Multi-colour collectibles. Palette keys map to C. */
const PK: Record<string, string> = { X: C.ink, W: C.paper, O: C.orange, G: C.green, g: C.grey, M: C.mint, A: C.amber, s: C.surface };

export const PICKUPS: Record<PickupKind, string[]> = {
  // A contact card: avatar and two lines of details.
  lead: ["XXXXXXXXX", "XWWWWWWWX", "XWOOWgggX", "XWOOWWWWX", "XWGGWgggX", "XWWWWWWWX", "XXXXXXXXX"],
  // A registration ticket with a perforation.
  ticket: ["XXXXXXXXX", "XWWWXOOOX", ".WgWXOOO.", "XWWWXOOOX", "XXXXXXXXX"],
  // One spreadsheet row.
  row: ["XXXXXXXXX", "XMMXWWWWX", "XMMXWggWX", "XXXXXXXXX"],
  // An API call: a request packet.
  packet: ["XXXXXXXXX", "XAXAAAXAX", "XXAAAAAXX", "XAXAAAXAX", "XXXXXXXXX"],
  // An AI draft: a page with a spark.
  draft: ["XXXXXXX..", "XWWWWWXX.", "XWggWOWXX", "XWWWOOOWX", "XWggWOWWX", "XWWWWWWWX", "XXXXXXXXX"],
};
export const PICKUP_PALETTE = PK;

export function drawMask(ctx: CanvasRenderingContext2D, mask: string[], x: number, y: number, color: string, s = 1) {
  ctx.fillStyle = color;
  for (let r = 0; r < mask.length; r++)
    for (let c = 0; c < mask[r].length; c++) if (mask[r][c] === "#") ctx.fillRect(x + c * s, y + r * s, s, s);
}

export function drawGrid(ctx: CanvasRenderingContext2D, grid: string[], x: number, y: number, pal: Record<string, string> = PK, s = 1) {
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[r].length; c++) {
      const col = pal[grid[r][c]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x + c * s, y + r * s, s, s);
    }
}
