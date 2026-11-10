# home-v2 (popover)

**Idea:** one 560px column of prose, no side panel. Hovering or focusing an experience link floats a small card (16:9 image, title, role · when, blurb, "Read more ↗") just below it, flipping above near the viewport bottom.

**Differs from current home:** no video tiles, no bento. Name, tagline, five short paragraphs, social links. Copy and cards come from `content/home-prose.md` via `/mocks/home-shared/load.js`.

**Look at:**
- Card scales 0.97 to 1 from the link's own x position, 140ms, with a 90ms open delay and 180ms close delay so the pointer can travel into the card. One card at a time.
- Keyboard: focus opens, Esc closes, blue focus ring (the only use of #0e3b8f besides "Read more" and social hover).
- Phone (max-width 600px): tap opens a bottom sheet with a scrim and a close button; tap outside also dismisses.
- Reduced motion: transitions removed.

**Notes / limits:**
- Fonts load from Google Fonts (Fraunces, Inter); offline falls back to Georgia and system-ui.
- Desktop: a second click on an open link follows its card link. The "Western / Ivey" card has no link, so no "Read more".
- No missing fields in the data. Card `label` is shown as the small caps eyebrow.
- Serve the repo root and open `/mocks/home-v2/` (the loader uses absolute paths).
