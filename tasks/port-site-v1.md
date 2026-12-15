# Port mocks/site-v1 into the Next app

Source: mocks/site-v1 (index.html + mc.css) + macbook-desktop-v1 (themes, work, footer, garden, principles, sigpixel,
os, app, pixelflower crayon, pixelsprites, style) + cynthia-v1 (app.js, style.css). Branch `concept/apps-badges`, nothing committed.

## Plan
1. Routes
   - `/` is served today by `app/route.ts` (a route handler that returns site/home/index.html). A page and a route
     handler can't share `/`, so the old home moves to `/classic` (`app/classic/route.ts`, unchanged otherwise).
   - Two root layouts via route groups, so the new site's CSS never meets the old global CSS (k2-k6, v32 theme,
     globals.css, SiteCursor):
     - `app/(main)/layout.tsx` = the old `app/layout.tsx`; `ask`, `play`, `work/[slug]`, `error`, `not-found` move under it (URLs unchanged).
     - `app/(site)/layout.tsx` + `app/(site)/page.tsx` = the new home at `/`.
   - Route handlers (`api`, `content`, `mocks`, `classic`) stay where they are.
2. Data (server): `lib/site/content.ts` reads content/home-cynthia.md, home-prose.md (+ home-mix-d), case-overviews.md,
   work-meta.md, *-case-study.md, site-workplay.md, macbook-desktop.md, macbook-desktop-stickers.md, reading.md and
   returns plain JSON (same parsing rules as the mock scripts). No client fetches of .md.
3. Client
   - Work section (name, intro, social, Most recently, tabs, grid, case-study popup) as React (SSR'd, so the text is in the HTML).
   - Laptop, desktop (os), footer bed, garden, principles, pixel signature: the mock's canvas/DOM code moved into
     TypeScript modules under `lib/site/client/`, started from one `useEffect` with cleanup. No window.* singletons.
   - Theme fixed to Pink sorbet, wallpaper fixed to crayon tulips; no pickers. No opening intro (site-v1 skipped it).
   - Library app: keep the mock's own port of BookShelf3D (sized for the 1000x688 desktop) rather than mounting the React one.
4. CSS: the mock stylesheets concatenated into `app/(site)/site.css`, font names swapped for next/font variables,
   `/public` prefixes dropped. Phone fix: Work tab must not overflow at 390px.
5. Verify: pnpm build, pnpm lint, screenshots (work top, work footer, play closed, play open, work at 390).

## Status (2026-12-10): done, uncommitted
- Routes: `/` = new site (static). Old home → `/classic`. `/play`, `/ask`, `/work/[slug]` moved under `app/(main)/` (same URLs; the moves are staged as renames).
- Added: `app/(site)/{layout.tsx,page.tsx,site.css}`, `components/site/{SiteApp,WorkSection,CasePopup}.tsx`,
  `lib/site/{types,content}.ts`, `lib/site/client/{dispose,sprites,crayon,footer,sigpixel,os,laptop}.ts`,
  `public/mocks/cynthia-v1/thumbs/intuit.jpg` (copy, so the Thumbs path in home-cynthia.md resolves).
- Content: `content/site-workplay.md` gained a `# Labels` section (aria labels the mock hardcoded: Close, Minimise, Role...).
- Verified: `pnpm build` passes; screenshots in `tasks/port-site-v1-shots/` (mock-* vs port-*); CDP checks of popup
  (open, arrows, Esc, focus), side-project popup, principle card, Play tab URL, sticker tap → card → case study, laptop
  open, Library and Finder apps; no console errors. Work tab at 390px: scrollWidth 390 (the mock was 441).
- `pnpm lint`: no ESLint config in the repo (`next lint` only opens its setup prompt).

## Differences from the mock
- Work section and popup are React (server-rendered text) instead of innerHTML; same markup and classes.
- No opening garden intro (site-v1 skipped it too), no theme/motif pickers (fixed Pink sorbet + crayon).
- Library app keeps the mock's own port of BookShelf3D (sized for the 1000x688 desktop), not the React component.
- Small additions: Enter/Space on the laptop's lip opens it; sticker drag captures the pointer only after it moves
  (tasks/lessons.md); clicking a principle card no longer also plants a flower behind it.
- The custom not-found now lives in the (main) group. With two root layouts, unmatched URLs probably get Next's default 404 page instead (not checked).
