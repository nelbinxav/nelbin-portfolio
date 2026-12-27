import { GLYPHS, CHAR_W } from "./font";
import { ICONS } from "./art";
import type { IconId } from "./levels";

/**
 * The game's bitmap font and icons as crisp SVG, for HTML menus and the invitation.
 * Server-safe: no hooks, no client code. Each renders one <path>, so they stay light.
 */
function maskPath(rows: string[], ox = 0, oy = 0) {
  let d = "";
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === "#") d += `M${ox + x} ${oy + y}h1v1h-1z`;
  });
  return d;
}

/** SVG path data for a line of pixel text, starting at (ox, oy), one unit per font pixel. */
export function textPath(text: string, ox = 0, oy = 0) {
  const str = text.toUpperCase();
  let d = "";
  for (let i = 0; i < str.length; i++) {
    const g = GLYPHS[str[i]] ?? GLYPHS["?"];
    d += maskPath([0, 1, 2, 3, 4].map((r) => g.slice(r * 3, r * 3 + 3)), ox + i * CHAR_W, oy);
  }
  return d;
}
export const textUnits = (text: string) => Math.max(1, text.length * CHAR_W - 1);
export const iconPath = (id: IconId, ox = 0, oy = 0) => maskPath(ICONS[id], ox, oy);

/** Pixel text. The visible SVG is decorative; the text itself is given to assistive tech. */
export function PixelText({ text, size = 4, color = "currentColor", className, as: Tag = "span" }: {
  text: string;
  /** CSS pixels per font pixel. */
  size?: number;
  color?: string;
  className?: string;
  as?: "span" | "h2" | "h3" | "p";
}) {
  const d = textPath(text);
  const w = textUnits(text);
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <svg aria-hidden="true" width={w * size} height={5 * size} viewBox={`0 0 ${w} 5`} shapeRendering="crispEdges" style={{ display: "block", maxWidth: "100%", height: "auto" }}>
        <path d={d} fill={color} />
      </svg>
    </Tag>
  );
}

export function PixelIcon({ id, size = 2, color = "currentColor" }: { id: IconId; size?: number; color?: string }) {
  return (
    <svg aria-hidden="true" width={9 * size} height={9 * size} viewBox="0 0 9 9" shapeRendering="crispEdges" style={{ display: "block", flex: "none" }}>
      <path d={maskPath(ICONS[id])} fill={color} />
    </svg>
  );
}
