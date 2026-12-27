# Portfolio redesign plan

Source of truth for the 2026 redesign of this portfolio. Future sessions should read this before changing the design, the diagrams or the content structure. Approved by the site owner on 2026-11-15.

## 1. Git and deployment rules

- Repository: `nelbin-portfolio`. All redesign work happens on the `redesign` branch.
- Checkpoint tag: `pre-redesign-2026-11-15` (commit `64b31f5`). Never move or delete it. Roll back with `git checkout pre-redesign-2026-11-15`.
- Do not push, merge or deploy without explicit approval from the owner. A push to `main` deploys to GitHub Pages automatically (`.github/workflows/deploy.yml`).
- Do not discard unrelated working-tree changes.
- Design skill: `.claude/skills/unslop` (local only; `.claude/` is git-ignored).

## 2. Visual identity: Palette A, light editorial

| Role | Token | Colour |
|---|---|---|
| Background (paper) | `--paper` | `#F3F0E8` |
| Primary text (ink) | `--ink` | `#151513` |
| Primary orange | `--orange` | `#FF5B1F` |
| Secondary surface | `--surface` | `#E2DDD0` |
| Deep green | `--green` | `#2F5D50` |
| Accessible orange text | `--orange-text` | `#B8400F` |

Derived tokens (tints of the same ramp, not new hues): `--card` `#FBF9F5`, `--ink-2` `#45413A` (secondary text), `--ink-3` `#5F594F` (muted text), `--line` ink at 12%.

Rules:

- 60-30-10: paper dominates, ink and surface carry the structure, orange is a few percent of any screen.
- Text on an orange fill is always ink, never white (ink on orange 5.9:1).
- Orange used as text or a link is `--orange-text` (4.9:1 on paper). It is not used as text on `--surface` (4.1:1).
- Deep green marks completed or approved states only.
- No violet or blue, no gradients between hues, no glows, no decorative grids, no gradient text, no `.em` italic emphasis.

Measured contrast (WCAG ratio):

| On | ink | ink-2 | ink-3 | orange-text | green |
|---|---|---|---|---|---|
| paper | 16.1 | 8.9 | 6.1 | 4.9 | 6.6 |
| surface | 13.5 | 7.5 | 5.1 | 4.1 (large text only) | 5.5 |
| card | 17.4 | 9.7 | 6.6 | 5.3 | 7.1 |

## 3. Typography

- Fonts are self-hosted in `app/fonts/` (latin subset, variable, SIL Open Font License), so builds do not need network access.
- Headlines: Newsreader, upright, weight 400 to 500. No italic emphasis.
- Body and interface: Geist.
- Technical labels, figures, stage numbers and real tool names: Geist Mono.
- Wordmark: "Nelbin Joseph" set in Geist 500. The script signature font is removed.
- Labels are sentence case. No uppercase tracked monospace labels.
- Numbers use tabular figures.

## 4. Direction

- Product: a portfolio for an AI automation and systems engineer who replaces manual business processes with connected systems.
- Character: exact, warm, hands-on.
- World: an operations desk. Paper, ink, structured workflows, a signal light showing a process is running.
- Moments: the hero pipeline and the four workflow diagrams.
- Signature: a small orange running indicator. It appears on the active hero pipeline stage, on the selected audience option (static there), and steps through the stages of the workflow diagrams (added at the owner's request, 2026-11-15). Nowhere else.

Avoid the generic AI-website look described in `.claude/skills/unslop/references/signs.md`.

## 5. Hero

- Existing portrait (`public/photos/profile.*`, served by `components/ui/PhotoFrame.tsx`).
- One headline, a short personal introduction, one primary and at most one secondary action.
- Audience switcher with three options. Each one changes the copy emphasis and the primary call to action:
  1. I'm hiring.
  2. I need a system built.
  3. I'm technical.
- Animated pipeline: Lead → Clean → Outreach → CRM. The active stage is orange. The animation pauses off-screen and when the tab is hidden, and is static under reduced motion.
- Hero copy and audience content live in `content/hero.ts`.

## 6. The four project diagrams

Checked against the repository content. Follow them exactly. Data lives in `content/workflows.ts` (projects 2 to 4) and `content/case-studies/webinar-automation.ts` (project 1).

### Project 1: GTM & Webinar Automation

Sources (Apollo, LinkedIn) → Clean / Validate → Email + LinkedIn Outreach → Registration → WebinarGeek → GoHighLevel → Calendar → Reminders → Attendance → Nurture → CRM

- No Enrichment step. Clay belongs only in the general capabilities section.
- Preserve the existing 11-stage case-study data. The short labels above are a `short` field on the same nodes, not a replacement.

### Project 2: Large-Scale Data Processing

Import → Clean → Validate → Segment → Qualify (ICP criteria) → Campaign-ready Export

- Show the existing metric: 500K+ records processed in minutes (capacity of one workflow, not a client result).
- No enrichment step.

### Project 3: Cloudflare Infrastructure Toolkit

CSV Input → 14 Python Scripts → Dry-run Diff → Cloudflare API → DNS + SPF / DKIM / DMARC across 300+ domains

- The dry-run diff is the highlighted orange stage. It is the key engineering differentiator.

### Project 4: AI Content Engine

Research → AI Drafting → Human Review → Scheduled Publishing

- Human review is the highlighted stage.
- State the principle: nothing is published without human approval.

### Diagram implementation

- One component, `components/diagrams/FlowDiagram.tsx`, used for all four. Responsive HTML/CSS nodes with measured SVG connectors.
- Labels come from repository content and stay editable there.
- Hairline connectors, ink labels, card surfaces, orange for the highlighted stage.
- Real tool names in Geist Mono.
- Every diagram carries the caption "Diagram of the workflow".
- No fake screenshots of Make, n8n, GoHighLevel or Cloudflare. No screenshots are planned. Generated editorial artwork is optional.

## 7. Layout and components

Removed:

- The universe / orbiting tool-name hero decoration (`components/universe/*`, `content/universe.ts`, `lib/universe-layout.ts`).
- `GlowBlob`, `TiltCard`, parallax, decorative grids, violet gradient text and `.em` styles.
- The repeated Need / What I can build / Example blocks.
- The decorative `HeroSystem` diagram and the looping tools marquee.

Used instead:

- Three prominent proof metrics, with the smaller facts as a quiet list beneath.
- Large project case-study tiles, one per project, each with its diagram.
- A concise "How I work" section that also carries the background and timeline (the old Process and About sections, consolidated).
- Varied layouts and generous whitespace.

Old anchors (`#work`, `#services`, `#process`, `#journey`, `#contact`) keep working.

## 8. Motion and performance

- GSAP stays for Flip (expanding case-study tiles). Lenis stays for desktop smooth scrolling only.
- No React Spring.
- No scroll reveals that hide content or leave blank gaps. Content is visible without JavaScript.
- The hero pipeline pauses off-screen and when the tab is hidden.
- Everything respects `prefers-reduced-motion`.
- One easing curve: `cubic-bezier(0.22, 1, 0.36, 1)`.

### Micro-interactions (approved 2026-11-15)

- Buttons lift 1px on hover; their arrow nudges 3px right. Press scales to 0.98.
- Project tiles lift 3px with a firmer edge and soft shadow on hover. "Stage notes" expands with GSAP Flip; the notes stagger in.
- Workflow diagrams: the running indicator steps through the stages every 1.1s while on screen. Passed connectors turn ink. It stops off-screen, in a hidden tab, under reduced motion, and while a stage is selected on the case-study page.
- Audience switcher: one card slides between options; the content below fades and rises 8px.
- Navigation: an ink underline draws in on hover and stays on the section in view.
- Content below the fold settles 20px upward as it scrolls in (GSAP ScrollTrigger). Position only, never opacity: nothing is ever hidden.
- No new dependencies. All movement uses transform and opacity.

## 9. Content integrity (mandatory)

- Preserve every existing project fact and exact metric.
- Ownership wording follows `content/ownership.ts` (Built, Led, Implemented, Contributed, Worked with).
- No client names.
- Do not overstate individual ownership of collaborative work.
- Do not invent functionality, tools, results or performance figures.
- Metrics measure different work and are never summed.

## 10. Phases

1. Phase 1: direction, palette and diagram approval (done).
2. Phase 2: colour tokens, typography, spacing and global styles.
3. Phase 3: hero, portrait, audience switcher and pipeline.
4. Phase 4: the four project case studies, diagrams and remaining content restructuring.
5. Phase 5: animation, responsive layout, accessibility, performance and build verification.

Before each phase, inspect the existing components and reuse them where they fit.

At completion: production build, desktop and mobile check, accessibility and reduced-motion check, link and navigation check, Git diff review, then a summary of changed files and open issues. Then wait for approval before any push or deploy.

## 11. Prototype: "You are the lead" (approved to build 2026-12-26, awaiting review)

The page runs as a system and the visitor is the record moving through it: Arrive → Qualify → Route → Approve → Hand over. Only two parts are built: the hero and the Cloudflare dry run.

- Content: `content/run.ts`. State: `lib/run.ts` (memory only; nothing stored or sent). Components: `components/run/`.
- Hero: the audience question is now a real step. Answering it re-orders the sections below (`routes` in `content/run.ts`).
- Dry run (`#dry-run`): four made-up changes on reserved `.example` domains, one of them unsafe. Applying the unsafe one must be undone before the visitor can continue.
- Rail: the same run in one line under the nav. The running indicator (section 4) may also appear here and on the desk's active stage.
- Changes to sections 5 and 8 while this is on trial: `components/hero/AudienceSwitcher.tsx` and `Pipeline.tsx` are unused but kept; the audience choice is no longer saved between visits.
- Undo: `.claude/snapshots/before-lead-prototype-2026-12-26.tar.gz` holds the files as they were before.
- Not built: the data, content and webinar demos, and the run receipt.

**Owner feedback, 2026-12-26:** the DNS / email dry run does not represent what they do; go-to-market systems do. Design work is on hold until the copy in `docs/content-rewrite.md` is approved. Do not extend the dry run.

The "Out of the Grid" game is paused (2026-12-26). Its files stay in `components/grid-game/` and `app/lab/`. The existing Automation Run is unchanged.

## 12. GTM copy and planner (2026-12-27, local, awaiting review)

This replaces section 11. The desk, rail, page re-ordering and DNS dry run are removed. It also replaces the hero in section 5 and the project list in section 6.

- Copy follows `docs/content-rewrite.md`. Page order: hero, plans, results, work, skills, process and background, game, contact.
- Planner (`#plans`, `content/plans.ts`, `components/plans/Planner.tsx`): the visitor picks one of nine go-to-market plans and the system is drawn with `FlowDiagram`. Orange marks the stage to build first. Labels are Done, In testing, Parts done and Can build.
- Work (`content/work.ts`): six projects as before / now, each stating Nelbin's part. The search and reply visuals are examples with made-up data and say so.
- DNS and domains are one line under "Also built", plus the technical list.
- The "Stage notes" expander and GSAP Flip are gone from the tiles.
- Undo: `.claude/snapshots/before-gtm-copy-2026-12-27.tar.gz`.

## 13. Whole-page redesign: "every dot is a lead" (2026-12-27, local, awaiting review)

The copy and page order from section 12 stay. The look changes. This replaces Palette A and the serif headings in the earlier sections.

- Idea: the portrait is exactly 5,000 dots, each standing for 1,000 lead records (5M+). The dots run through the chosen plan in the planner, come back as counted results (40, 25, 6), and the last one is the "Book a call" button.
- Portrait: `components/dots/DotPortrait.tsx`. A lens under the pointer shows the photo; a button shows all of it. `npm run portrait` rebuilds the dots and the cut-out from the photo (the crop and face area are set at the top of `scripts/portrait.mjs`).
- Planner: `components/dots/DotStream.tsx` draws the dots; it stops when off-screen. The number of dots is decoration, not a measured result.
- Palette: orange `#ff5b1f`, ink `#141414`, paper `#f2f2ef`, stone `#e2e2dd`, green `#2f5d50`. Type: Geist only.
- Reduced motion: the dots start in place and do not travel. Without JavaScript, a still image shows.
- No outside code was copied; the references were used for ideas only.
- Undo: commit `84d6ef9` is the version before this.

## 14. "I can" (2026-12-27, local, awaiting review). This is the current home page

The owner turned down two looks the same day: the dots (section 13) and a patch-bay rack of tools. Reasons given: the photo was cropped, the box of tools did not look good, and the copy described the job at the company instead of what they can do.

- Photo: the original studio portrait, whole and never cropped. Its grey backdrop is continued in CSS (`.studio` in `app/can.css`), with colours sampled from the photo's own edges.
- Copy: `content/can.ts`. Headings say "I can", and the reader is "you". The company is named only as the credit under the results and in the work history. `proof` says what has been built and how much of it was Nelbin's.
- Six abilities, each with something to try (`components/can/Demos.tsx`), on its own paper colour. All data in them is made up and labelled. The lead search is a small word reader (`components/can/parse.ts`), not AI, and says so.
- Nine plans: a plain list that opens to show the steps and where to start.
- Backups in `.claude/snapshots/`: `dots-redesign-2026-12-27.tar.gz`, `patch-bay-2026-12-27.tar.gz`.
- Once approved, remove what is no longer used: `components/dots`, `components/plans`, `components/work`, the old files in `components/sections` (keep `PlayInvite.tsx`), their CSS, the dot images and `scripts/portrait.mjs`.

### 14.1 Creative layer (2026-12-27)

The owner approved the theme and asked for more creativity without changing it. Layout, copy, colours and photo stay the same; only behaviour was added.

- First screen (`components/can/Studio.tsx`): a lamp follows the pointer and lights the backdrop behind Nelbin. Six papers can be pulled down behind them. Grey, the original, is the default.
- `npm run studio` rebuilds the two layers this needs, `person.webp` and `shade.webp`, from the photo. They load after the page.
- Sections: each coloured paper unrolls once when it is reached.
- Demos: the search sentence types itself once and marks the words it understood; an approved draft gets a stamp; plan steps appear in order.
- With reduced motion none of this moves, and papers change at once. Without JavaScript the page looks as before.
- Backup from before this: `.claude/snapshots/i-can-2026-12-27.tar.gz`.

### 14.2 Case study, moments between sections, new game (2026-12-27)

- Clean-up from section 14 is done: old section components, both old games, dot images, GSAP, Geist Mono and unused CSS are gone. They remain in git history (`a067d17` and earlier).
- Case study (`/systems/webinar-automation`): same voice and papers as the home page. Same facts; the results come from `content/metrics.ts`.
- Character (`components/nelbin/figure.ts`): a slim cut-paper figure, with the face traced from the photo's measurements. One set of shapes is used on the page and in the game. Never lighten the skin colours.
- Between sections (`components/nelbin/Between.tsx`): Nelbin pulls the six papers across as you scroll, sits on the edge of the results and looks at the pointer, and paper offcuts can be swept about. All are still under reduced motion.
- Game (`components/coffee-run/`): "Coffee run", one button, no work content. It replaces Automation Run and the paused "Out of the Grid". Only the best distance is stored, in the visitor's browser.
