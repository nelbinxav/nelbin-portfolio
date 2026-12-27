/**
 * A 3 × 5 bitmap font for in-canvas text. Each glyph is five rows of three pixels.
 * Advance is 4px per character at scale 1. Uppercase only; lower-case input is upper-cased.
 */
/** Five rows of three pixels each, separated by spaces. */
const SRC: Record<string, string> = {
  A: ".#. #.# ### #.# #.#", B: "##. #.# ##. #.# ##.", C: ".## #.. #.. #.. .##", D: "##. #.# #.# #.# ##.",
  E: "### #.. ##. #.. ###", F: "### #.. ##. #.. #..", G: ".## #.. #.# #.# .##", H: "#.# #.# ### #.# #.#",
  I: "### .#. .#. .#. ###", J: "..# ..# ..# #.# .#.", K: "#.# #.# ##. #.# #.#", L: "#.. #.. #.. #.. ###",
  M: "#.# ### #.# #.# #.#", N: "##. #.# #.# #.# #.#", O: ".#. #.# #.# #.# .#.", P: "##. #.# ##. #.. #..",
  Q: ".#. #.# #.# ##. .##", R: "##. #.# ##. #.# #.#", S: ".## #.. .#. ..# ##.", T: "### .#. .#. .#. .#.",
  U: "#.# #.# #.# #.# ###", V: "#.# #.# #.# #.# .#.", W: "#.# #.# #.# ### #.#", X: "#.# #.# .#. #.# #.#",
  Y: "#.# #.# .#. .#. .#.", Z: "### ..# .#. #.. ###",
  "0": "### #.# #.# #.# ###", "1": ".#. ##. .#. .#. ###", "2": "##. ..# .#. #.. ###", "3": "##. ..# .#. ..# ##.",
  "4": "#.# #.# ### ..# ..#", "5": "### #.. ##. ..# ##.", "6": ".## #.. ### #.# ###", "7": "### ..# .#. .#. .#.",
  "8": "### #.# ### #.# ###", "9": "### #.# ### ..# ##.",
  ".": "... ... ... ... .#.", ",": "... ... ... .#. #..", ":": "... .#. ... .#. ...", "!": ".#. .#. .#. ... .#.",
  "?": "##. ..# .#. ... .#.", "/": "..# ..# .#. #.. #..", "-": "... ... ### ... ...", "+": "... .#. ### .#. ...",
  "'": ".#. .#. ... ... ...", "(": ".#. #.. #.. #.. .#.", ")": ".#. ..# ..# ..# .#.", "%": "#.# ..# .#. #.. #.#",
  ">": "#.. .#. ..# .#. #..", "<": "..# .#. #.. .#. ..#", _: "... ... ... ... ###", "{": ".## .#. ##. .#. .##",
  "}": "##. .#. .## .#. ##.", "#": "#.# ### #.# ### #.#", "*": "... #.# .#. #.# ...", "=": "... ### ... ### ...",
  "·": "... ... .#. ... ...", "×": "... #.# .#. #.# ...", "&": ".#. #.# .#. #.# .##", "@": "### #.# ### #.. ###",
  "↑": ".#. ### .#. .#. .#.", "↓": ".#. .#. .#. ### .#.", "→": "... ..# ### ..# ...", "♥": "... #.# ### ### .#.",
  " ": "... ... ... ... ...",
};
export const GLYPHS: Record<string, string> = Object.fromEntries(Object.entries(SRC).map(([k, v]) => [k, v.replaceAll(" ", "")]));

export const CHAR_W = 4;
export const CHAR_H = 6;

export function textWidth(text: string, scale = 1) {
  return Math.max(0, text.length * CHAR_W * scale - scale);
}

/**
 * Draw text with the bitmap font. align: "left" | "center" | "right" relative to x.
 * shadow draws a 1-pixel drop shadow (in font pixels) in the given colour first.
 */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  opts: { scale?: number; align?: "left" | "center" | "right"; shadow?: string } = {},
) {
  const s = opts.scale ?? 1;
  const str = text.toUpperCase();
  const w = textWidth(str, s);
  let x0 = Math.round(opts.align === "center" ? x - w / 2 : opts.align === "right" ? x - w : x);
  const y0 = Math.round(y);
  const pass = (col: string, off: number) => {
    ctx.fillStyle = col;
    for (let i = 0; i < str.length; i++) {
      const g = GLYPHS[str[i]] ?? GLYPHS["?"];
      for (let p = 0; p < 15; p++) {
        if (g[p] !== "#") continue;
        ctx.fillRect(x0 + i * CHAR_W * s + (p % 3) * s + off, y0 + Math.floor(p / 3) * s + off, s, s);
      }
    }
  };
  if (opts.shadow) pass(opts.shadow, s);
  pass(color, 0);
  return w;
}
