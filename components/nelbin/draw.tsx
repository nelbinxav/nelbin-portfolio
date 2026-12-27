import type { Shape } from "./figure";

/** The paper figure as SVG paths. Works on the server, so it is there before any script runs. */
export const Paths = ({ shapes }: { shapes: Shape[] }) => (
  <>
    {shapes.map((s, i) => (
      <path key={i} d={s.d} transform={s.m ? `matrix(${s.m.join(" ")})` : undefined} fill={s.line ? "none" : s.fill} stroke={s.line ? s.fill : undefined} strokeWidth={s.line} strokeLinecap="round" />
    ))}
  </>
);

/** Move an already drawn figure to a new pose. */
export function redraw(g: SVGGElement, shapes: Shape[]) {
  while (g.childElementCount > shapes.length) g.lastElementChild!.remove();
  shapes.forEach((s, i) => {
    const el = g.children[i] ?? g.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"));
    el.setAttribute("d", s.d);
    if (s.m) el.setAttribute("transform", `matrix(${s.m.join(" ")})`); else el.removeAttribute("transform");
    el.setAttribute("fill", s.line ? "none" : s.fill);
    if (s.line) { el.setAttribute("stroke", s.fill); el.setAttribute("stroke-width", String(s.line)); el.setAttribute("stroke-linecap", "round"); } else el.removeAttribute("stroke");
  });
}

const cache = new Map<string, Path2D>();
/** The same figure on a canvas. Heads and shoes never change shape, so their paths are kept. */
export function paint(ctx: CanvasRenderingContext2D, shapes: Shape[]) {
  for (const s of shapes) {
    let p = s.m ? cache.get(s.d) : undefined;
    if (!p) { p = new Path2D(s.d); if (s.m) cache.set(s.d, p); }
    ctx.save();
    if (s.m) ctx.transform(...s.m);
    if (s.line) { ctx.lineWidth = s.line; ctx.lineCap = "round"; ctx.strokeStyle = s.fill; ctx.stroke(p); } else { ctx.fillStyle = s.fill; ctx.fill(p); }
    ctx.restore();
  }
}
