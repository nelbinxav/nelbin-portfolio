# Nelbin Joseph: portfolio

Personal portfolio of Nelbin Joseph, GTM Systems & AI Automation Engineer.
Live: https://nelbinxav.github.io/nelbin-portfolio/

Built with Next.js (static export), TypeScript, Tailwind CSS v4, GSAP and Lenis. Deployed to GitHub Pages by GitHub Actions on every push to `main`.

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
| Colours, type, spacing, motion | `app/globals.css` (design tokens at the top) |
| First screen | `content/hero.ts` |
| Go-to-market plans and their done / can build labels | `content/plans.ts` |
| Results and scale | `content/metrics.ts` |
| Selected work | `content/work.ts` |
| A full case study | `content/case-studies/` |
| Skills, process, background | `content/skills.ts`, `content/capabilities.ts` (technical list), `content/method.ts`, `content/experience.ts` |
| Tools | `content/tools.ts` |
| Your photo | `public/photos/profile.jpg`, then run `npm run photos` to regenerate the responsive sizes |

Adding a case study is one data file in `content/case-studies/` plus an entry in its `index.ts`.

## Notes

- Client names are intentionally left out. Ownership wording (Built, Led, Implemented, Contributed, Worked with) is defined in `content/ownership.ts`.
- "Done" means a system exists. "Can build" means the skill is there but that exact system does not exist yet. Never mix the two.
- If you add a custom domain, set `url` in `content/site.ts` and remove the base path in `.github/workflows/pages.yml`.

All text, imagery and photographs are © Nelbin Joseph. The source code structure may be used as a reference, but please do not reuse the content or photo.
