import { GameLauncher } from "@/components/game/GameLauncher";
import { iconPath, textPath, textUnits } from "@/components/game/pixel";
import type { IconId } from "@/components/game/levels";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * "Need a break?" The invitation to the mini-game. Server-rendered: the pixel scene is one SVG
 * built from the game's own font, icons and sprite sheet, and the game itself only loads on click.
 */
export function PlayInvite() {
  return (
    <section id="play" className="section" aria-labelledby="play-title">
      <div className="wrap">
        <div className="play-card tone-ink">
          <div className="play-copy">
            <p className="play-kicker">Need a break?</p>
            <h2 id="play-title" className="h2 mt-3">Let&apos;s play a little game.</h2>
            <p className="lead mt-5">
              Take a break from scrolling. Run through the world of automation, collect system modules and see if you can build the ultimate workflow.
            </p>
            <div className="mt-8">
              <GameLauncher />
            </div>
            <ul className="play-meta mt-6" aria-label="About the game">
              <li>4 worlds</li>
              <li>1 final challenge</li>
              <li>About 5 minutes</li>
              <li>Keyboard or touch</li>
            </ul>
          </div>
          <PixelScene />
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------- */

const SKY = ["#3b2740", "#5a3350", "#874055", "#b8525a", "#df6d4f", "#f08e4f", "#f6b35e", "#f9d07e"];
const G = 80; // ground line in scene units

function bands() {
  const out: { y: number; h: number; c: string }[] = [];
  const weights = SKY.map((_, i) => 1 + i * 0.35);
  const total = weights.reduce((a, b) => a + b, 0);
  let y = 0;
  SKY.forEach((c, i) => {
    const h = i === SKY.length - 1 ? G - y : Math.round((G * weights[i]) / total);
    out.push({ y, h, c });
    y += h;
  });
  return out;
}

function sunPath(cx: number, cy: number, r: number) {
  let d = "";
  for (let y = -r; y <= r; y++) {
    if (y > 2 && y % 4 === 0) continue; // the retro stripes
    const half = Math.round(Math.sqrt(r * r - y * y));
    d += `M${cx - half} ${cy + y}h${half * 2}v1h${-half * 2}z`;
  }
  return d;
}

/** A fixed skyline, so the server render is deterministic. */
const FAR = [[0, 22, 26], [20, 16, 34], [34, 22, 20], [54, 18, 38], [70, 24, 24], [92, 16, 44], [106, 22, 28], [126, 18, 36], [142, 20, 24]];
const MID = [[4, 20, 30], [26, 16, 44], [44, 24, 26], [70, 18, 52], [90, 26, 34], [118, 20, 46], [140, 22, 30]];

function windows() {
  let d = "";
  MID.forEach(([x, w, h], i) => {
    for (let wy = G - h + 4; wy < G - 4; wy += 6)
      for (let wx = x + 3; wx < x + w - 3; wx += 5) if ((wx * 7 + wy * 13 + i) % 5 < 2) d += `M${wx} ${wy}h2v3h-2z`;
  });
  return d;
}

const CHIPS: { x: number; y: number; icon: IconId; label: string; align: "c" | "r" }[] = [
  { x: 70, y: 52, icon: "search", label: "APOLLO", align: "c" },
  { x: 88, y: 28, icon: "screen", label: "WEBINARGEEK", align: "c" },
  { x: 116, y: 52, icon: "terminal", label: "PYTHON", align: "c" },
  { x: 138, y: 28, icon: "cloud", label: "CLOUDFLARE", align: "r" },
];

function PixelScene() {
  const sprite = `${BASE}/game/nelbin-sprites.png`;
  return (
    <div className="play-scene" aria-hidden="true">
      <svg viewBox="0 0 160 100" shapeRendering="crispEdges" preserveAspectRatio="xMidYMax slice">
        {bands().map((b) => <rect key={b.y} x="0" y={b.y} width="160" height={b.h} fill={b.c} />)}
        <path d={sunPath(132, 46, 15)} fill="#ffe3a8" />
        {FAR.map(([x, w, h]) => <rect key={`f${x}`} x={x} y={G - 8 - h} width={w} height={h + 8} fill="#8a4a5c" />)}
        {MID.map(([x, w, h], i) => <rect key={`m${x}`} x={x} y={G - h} width={w} height={h} fill={i % 2 ? "#342a3a" : "#2a2530"} />)}
        <path d={windows()} fill="#ffcf8a" />
        <rect x="0" y={G} width="160" height="1" fill="#e2ddd0" />
        <rect x="0" y={G + 1} width="160" height="4" fill="#b9b2a2" />
        <rect x="0" y={G + 5} width="160" height="15" fill="#2b2a2e" />
        <path d="M6 93h12v1H6zM38 93h12v1H38zM70 93h12v1H70zM102 93h12v1h-12zM134 93h12v1h-12z" fill="#e2ddd0" />

        {/* logo */}
        <path d={textPath("NELBIN:", 8, 7)} fill="#151513" transform="translate(0.5 0.5)" />
        <path d={textPath("NELBIN:", 8, 7)} fill="#f3f0e8" />
        <g transform="translate(8 15) scale(2)">
          <path d={textPath("THE AUTOMATION RUN")} fill="#151513" transform="translate(0.5 0.5)" />
          <path d={textPath("THE AUTOMATION RUN")} fill="#ff5b1f" />
        </g>

        {/* the workflow Nelbin is about to run */}
        <path d="M56 62h20M83 52V41h8M104 34h14v24M129 58h15V41" fill="none" stroke="#151513" strokeWidth="1" strokeDasharray="2 2" />
        {CHIPS.map((c, i) => {
          const lw = textUnits(c.label);
          const lx = c.align === "c" ? Math.round(c.x + 6.5 - lw / 2) : c.x + 13 - lw;
          return (
            <g key={c.label} className="play-chip" style={{ animationDelay: `${i * -0.4}s` }}>
              <rect x={c.x - 1} y={c.y - 1} width="15" height="15" fill="#151513" />
              <rect x={c.x} y={c.y} width="13" height="13" fill="#ff5b1f" />
              <rect x={c.x + 1} y={c.y + 1} width="11" height="11" fill="#151513" />
              <path d={iconPath(c.icon, c.x + 2, c.y + 2)} fill="#f3f0e8" />
              <path d={textPath(c.label, lx, c.y + 16)} fill="#151513" transform="translate(0.5 0.5)" />
              <path d={textPath(c.label, lx, c.y + 16)} fill="#f3f0e8" />
            </g>
          );
        })}

        {/* Nelbin, from the game's sprite sheet */}
        <rect x="31" y={G} width="14" height="2" fill="rgb(13 13 16 / 0.35)" />
        <svg x="26" y={G - 31} width="24" height="32" viewBox="0 0 24 32" overflow="hidden">
          <image className="play-sprite" href={sprite} width="144" height="288" />
        </svg>
      </svg>
    </div>
  );
}
