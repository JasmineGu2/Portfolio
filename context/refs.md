# Refs
One line each: what it is, why it matters. Open only when the task needs it.

## Notes (Obsidian)
- notes/intent.md - who the site is for, what it says, voice rules (auto-loaded via CLAUDE.md)
- notes/Content.md - brainstorm: about-me details, side quests, beliefs, product trends, tools I built, experience list. Contains a pasted block of someone else's contact links (inspiration only)
- notes/Ideas.md - footer and interaction ideas (book rec, signature, terminal animation, dither, polaroid gallery)
- notes/Jasmine Gu.md - bio highlights and positioning ("technical depth and user empathy")
- notes/Branding of portfolio.canvas - branding canvas

## Specs
- specs/01-product-overview.md - thesis "I kept zooming out", what visitors should leave with
- specs/02-site-architecture.md - pages and navigation
- specs/03-data-model.md - shared data layer for experiences and projects
- specs/04-visual-system.md - visual system (fonts stale: says Bootzy; design.md wins)
- specs/05-work-and-projects.md - work and project pages
- specs/06-agent-architecture-page.md - architecture page
- specs/07-ask-Jasmine-Guided Portfolio.md - the Ask Jasmine chat (secondary)
- specs/08-build-plan.md - build plan
- specs/09-dot-fabric-visual.md - dot fabric visual
- specs/10-agent-card-components.md - agent card components
- specs/11-performance-budget.md - motion, canvas and media budget
- specs/visuals/ - visual notes (hover inspo, dot fabric, overview)

## Build history
- tasks/lessons.md - 60 rules learned from corrections (pointer capture, CSS specificity, video autoplay, hydration...)
- tasks/todo.md - phase 1-29 build log
- docs/TYPOGRAPHY.md - old type guide (National 2 / Feature; stale)
- docs/REFACTORING_SUMMARY.md, docs/SKILLS_MAP_IMPLEMENTATION.md, docs/DEPLOY.md - past implementation notes, Vercel deploy steps

## Images and mocks
- context/images/Screenshot 2026-08-24 at 6.57.59 AM.png - hover inspiration (embedded in specs/visuals/hover.md)
- context/images/Screenshot 2026-09-24 022523.png - screenshot from 2026-09-24 (purpose unknown)
- mocks/hero-options-v1/, mocks/hero-variations-v1/ - earlier hero explorations
- context/images/map-ref-early-2026-09-28.png, map-ref-full-2026-09-28.png - blueprint city map inspo: streets named after tech (Engineering Bd, Product Av, Java Rue), experiences as pins, orange "Jasmine Gu / Product Engineer" label; early = sparse grid, full = dense city. For the scroll-built map mock.
- context/images/claude-notification-raw.png - raw screenshot of the Claude terminal outline + "Claude is waiting for your input" toast (unblurred desktop icons; not served). Public copy with icons blurred: public/about/tools-created/claude-notification.webp, shown on hover in the Tools I've Created card.
- context/images/job-bot-telegram-raw.png - raw Telegram "career bot" message listing job postings (shows her private Notion link; not served). Public copy with the "Open: notion.so/..." line blurred: public/about/tools-created/job-bot.webp, the Job scraping bot pop-up on /about.
- context/images/workspace-shortcut-raw.jpg - raw macOS Shortcuts "Deep Work Mac" window with its AppleScript (not served). Public copy at 1200px: public/about/tools-created/workspace-shortcut.webp, the Apple Shortcuts pop-up on /about.
- context/images/hero-layout-ref-2026-09-30.png - Jazz's target home hero layout: name card left, highlights overlapping its lower-right, blueprint diagram top-right, Experience card right overlapping the diagram's bottom; slight overlaps, varied tilts.
- context/images/home-prose-ref-2026-11-09.png - Jazz's target home direction (Joy Harjanto's site): name, short prose paragraphs with underlined inline links, a cream card on the right that previews whatever link you hover (label + two image cards with captions), small social links at the bottom. She wants hover on each experience to tell more, and to drop the video tiles.
- context/images/ascii-desktop-ref-2026-11-18.png - Jazz's theme ref for home v20: light grey "riced" Linux desktop, white floating terminal windows, ASCII box borders with titles in the line (Search──, Welcome──), big pixel "hello", inverted selected rows, a thin status bar (Playing · one two three · date), an ASCII bunny. Keep her layout, borrow the motif.
- mocks/home-v13..v16 - messaging round 2 (2026-11-18): same page, copy in content/home-mix-e..h.md modelled on admired personal sites (short opener, employers inside sentences, one personal fact early, no closing pitch), mostly in Jazz's words from notes/Content.md.
- mocks/home-v9..v12 - messaging test (2026-11-18): v5 layout with four copy mixes (content/home-mix-a..d.md: hero first, about me first, problems I solve, not on my resume), written as a warm note; work videos play in the hover panel.
- mocks/home-v1..v8 - prose home with hover-to-learn-more (2026-11-09): v1 swap panel, v2 popover, v3 margin notes, v4 linked index; v5-v8 are the same four with blueprint accents on cream. All read copy from content/home-prose.md via mocks/home-shared/load.js (serve the repo root, open /mocks/home-vN/). Side-by-side: mocks/home-compare/compare.png and compare-blueprint.png.

- Hack Western sponsor dashboard case study (content/hack-western-case-study.md): sources are the hackwestern repo origin/main docs/decisions.md + PRs #1208 #1215 #1223 #1227 #1228 #1230, and the "Spon Team RUN OF SHOW" Google Sheet (tabs Sponsor Day-Of, Coffee Chat Invites, Sponsor Judging). Format modeled on rachelchen.tech case studies (2026-12-05).

## Cynthia Wang style (2026-12-07)
- context/refs-cynthia/projects-1440.png, veros-1440.png, projects-390.png - cynthwang.com/projects and a case-study popup (Veros). Jazz's target structure: full-bleed art motif on top, script name, intro + "Most recently" list, dot tabs, 3-col project grid, case studies open as a popup with prev/next. Her HTML/CSS sit beside them (gitignored, study only).
- mocks/cynthia-v1 - Jazz's site in that structure, motif left blank for her own art. Copy: content/home-cynthia.md (+ home-prose Cards, case-overviews, *-case-study.md). Serve the repo root, open /mocks/cynthia-v1/ (#autodesk opens a popup, ?theme=dark, ?tab=1).

## Sticker motif (2026-12-08)
- context/refs-stickers/ - sticker board that peels onto a to-do list (keyframes, poster, video, brief.md). Jazz's motif direction: minimalist die-cut stickers on a MacBook lid, peel/drag/slap interaction, above the Cynthia-style page.
