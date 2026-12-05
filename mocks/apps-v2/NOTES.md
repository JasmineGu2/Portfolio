# apps-v2 · badge map (competency board)

The home page as an engineering competency map. Left: "Badges I earned at work", one column per place (4 across, 2 rows), each with a place, role and dates header (links to the case study) and its badges as embroidered patches. Right: "Tools I built with them", the six apps as compact cards (link to each app's Link). Navy SVG connector lines run from each app's left edge to the badges in its `Uses` line. By default they are faint and dotted. Hovering or focusing an app makes its lines solid and lights its badges. Hovering or focusing a badge lights the apps that use it. Clicking a badge pins that state, and Escape clears it. Thesis and Sub are the headline, with the name in a navy pixel label above them.

Style is copied from home-v32 (grey paper grain, square ink frames, navy #0e3b8f only, Silkscreen pixel type, checker corners, dotted rules, uppercase spaced labels). The left pixel wall is narrower (84px) so the map gets the width. Fits one screen at 1440x900.

Phone (≤900px): no lines. Places stack, and each app shows a "Uses" chip row under it.

## How it reads the content
- `board.js` fetches `/content/apps-concept.md`, strips the front matter and `<!-- -->` comments, splits on `# ` sections, and reads `## id` blocks (`Key: value` lines plus `- ` badge lines). `# Labels` is read as `Key: value` lines (keys can have spaces).
- The name comes from `# Name` in `/content/home-prose.md`. No other text is hardcoded. The counts in the window bars (18, 06) are computed.
- Badge texts can contain commas ("Google Sheets, Slack and cron integrations"), so the `Uses` line is matched against known badge texts, longest first, not split on commas. Uses text that matches no badge is dropped silently.
- Any value containing `TODO` is hidden. Ask Jazz's Problem is never shown (Problem isn't shown on the cards anyway).
- `Image:` paths get a `/public` prefix. Apps without an image get a navy checker tile.
- `Status: check` shows the `Status check` label ("Draft") as a dashed tag.
- `#focus=<app id>` or `#focus=<place>--<n>` (a badge, 0-based) pins a hover state for screenshots.

## Files
- index.html, style.css, board.js
- shots/desktop.png (1440x900), shots/hover.png (`#focus=spon-dashboard`), shots/hover-badge.png (`#focus=tesla--3`), shots/phone.png (390 full page)

## Open questions
- The first row (Tesla, Autodesk, Autodesk Fusion, Hack Western) gets navy, larger names only because of content order. Should prominence be an explicit field (e.g. `Featured: yes`) instead?
- 12 of the 18 badges have no app using them (only 6 are in any Uses line), so they never light up. Is that fine (it shows range), or should more Uses lines point at Tesla and Autodesk badges?
- NFC Walk and Remote PC have no Uses, so they have no lines and look disconnected on the map.
- Should the app cards show `Problem` (hidden here to keep the cards compact)?
- On phone the badge board is long (8 places) before the apps. Apps first on phone?
