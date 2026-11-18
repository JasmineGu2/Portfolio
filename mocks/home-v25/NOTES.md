# home-v25: colour-coded work, one compact sheet

Idea: each card Label owns a colour, used everywhere that category shows up, on a three-column desktop that fits one screen (no page scroll at 1440x900 or 1280x800).

Differs from v21:
- Layout: [intro] [experience over currently] [preview over highlights], 14px gaps, status bar fixed at the bottom. Phone (<=860px) stacks and scrolls.
- Warm sand desktop, cream windows with a 5px colour stripe (five-colour on intro and experience). Pixel name split blue / orange from the name text.
- Rec note is now a centred floating window with a dimmed backdrop (Close button, Escape, click outside). It no longer pushes content.
- Legend of the five categories sits at the foot of the experience box, built from the card Labels (text after the "·"). No new copy.

Palette / category mapping (derived in JS from each card's Label):
- Work · Engineering: blue #0e3b8f
- Work · Product: orange #ed3801 (text/fills use #c22f00)
- Community: green #2f9e63 (dark #17693f)
- School: amber #f0a313 (dark #865000)
- Side projects: berry #c42a7a (dark #a01f63)
Used on: experience rows (left bar, year chip, hover fill), prose link underline + hover, preview window border / title tab / label / video frame, default-card minis, highlight markers (by position: product, engineering, side, community).

Look at: hover a row or a prose link (Western / Ivey turns amber, build little tools turns berry), the rec popover, 1280x800 fit.
