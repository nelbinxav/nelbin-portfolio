# Nelbin: The Automation Run

A small pixel-art runner embedded in the portfolio. Four worlds built from the real work in `content/`
(Growth & GTM, Webinar Automation, Data Engineering, Infrastructure & AI), then a final challenge, The Manual Workflow.

## How it is wired

| File | Role |
| --- | --- |
| `components/sections/PlayInvite.tsx` | The "Need a break?" section. Server-rendered pixel scene, no game code. |
| `GameLauncher.tsx` | The PLAY button. Warms the game chunk on hover or focus, opens it on click, locks page scroll. |
| `AutomationRun.tsx` | The game overlay (lazy). Menus, HUD-less HTML screens, keyboard and touch controls, cleanup. |
| `engine.ts` | Fixed-timestep canvas engine: physics, spawning, collisions, worlds, boss, in-canvas HUD. |
| `levels.ts` | The four worlds. Tools and stages from the portfolio content; figures pulled from `content/metrics.ts` with their scope. |
| `sprites.ts` | Nelbin's 24 × 32 sprite, composed from shared parts so every frame stays consistent. |
| `scenes.ts` | Parallax environments, generated once per world into offscreen canvases. |
| `art.ts`, `font.ts`, `pixel.tsx` | Item and icon pixel art, a 3 × 5 bitmap font, and SVG versions for HTML. |
| `audio.ts` | WebAudio chiptune effects. No audio files. |
| `game.css` | Game styles, loaded with the game chunk only. |

The sprite sheet `public/game/nelbin-sprites.png` (idle, run, jump, fall, land, collect, victory, hurt, game over;
one row each, 24 × 32 cells, transparent) is exported from `sprites.ts`:

```
node scripts/sprite-sheet.mts                # writes public/game/nelbin-sprites.png
node scripts/sprite-sheet.mts preview.png 8  # an 8× copy for reviewing the art
```

Re-run it after changing `sprites.ts`; the invitation section uses the PNG, the game uses `sprites.ts` directly.

## Controls

Space / ↑ / W jump (hold for higher) · ↓ / S drop faster · E / Enter approve (world 4) · P / Esc pause · M sound · R restart.
Touch: Jump pad or tap the screen, ↓ pad, Approve pad in world 4.

## Storage

`localStorage` only: `nelbin-run-best`, `nelbin-run-endless-best`, `nelbin-run-endless-unlocked`, `nelbin-run-muted`.
No accounts, no network calls, no leaderboard.

## Content rules

Game numbers (score, records collected) are game numbers. Real figures appear only on the world intro cards,
pulled from `content/metrics.ts` with their scope line. The ending is a game narrative, not a client result.
