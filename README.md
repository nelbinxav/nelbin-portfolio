# Nelbin Joseph: portfolio

Personal portfolio of Nelbin Joseph, GTM Systems & AI Automation Engineer.
Live: https://nelbinxav.github.io/nelbin-portfolio/

Built with Next.js (static export), TypeScript, Tailwind CSS v4 and Lenis. Deployed to GitHub Pages by GitHub Actions on every push to `main`.

## Run it

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # builds the static site to ./out and serves it
```

## Where things live

| To change | Edit |
|---|---|
| Name, role, contact links, site URL, nav | `content/site.ts` |
| Colours, type, spacing, motion | `app/globals.css` (tokens at the top), `app/can.css` (sections) |
| First screen, the six "I can" parts and the plan wording | `content/can.ts` |
| The six demos | `components/can/` |
| The drawn character, and the moments between sections | `components/nelbin/` (`npm run figure -- sheet.png` draws a review sheet) |
| The game | `components/coffee-run/` |
| Steps and status of the nine plans | `content/plans.ts` |
| Results | `content/metrics.ts` |
| A full case study | `content/case-studies/` |
| Skills, process, background | `content/skills.ts`, `content/capabilities.ts` (technical list), `content/method.ts`, `content/experience.ts` |
| Tools | `content/tools.ts` |
| Your photo | `public/photos/profile.jpg`, then run `npm run studio` |

Adding a case study is one data file in `content/case-studies/` plus an entry in its `index.ts`.

## Notes

- Client names are intentionally left out. Say plainly how much of each piece of work was Nelbin's.
- "Done" means a system exists. "Can build" means the skill is there but that exact system does not exist yet. Never mix the two.
- If you add a custom domain, set `url` in `content/site.ts` and remove the base path in `.github/workflows/pages.yml`.

All text, imagery and photographs are © Nelbin Joseph. The source code structure may be used as a reference, but please do not reuse the content or photo.
