# Narrative style study: agentiquette, Jerry Di (Exa), Rachel Chen (OpenAI)

Date: 13 December 2026. Read from rendered pages (headless Chrome at 1440 px), computed styles via DevTools, and each site's CSS. Screenshots are in the session scratchpad (`audit/shots/ag-*`, `jx-*`, `rc-*`). This describes structure and values only; no copy or assets are reused.

## 1. agentiquette.dev/designing (a chapter of a guide)

**Fonts**
- Everything is the system UI stack (`-apple-system, SF Pro Display, Helvetica Neue`). The CSS also loads Geist, Geist Mono, Inconsolata (captions) and Caveat (handwritten bits).
- H1 24 px / 500 / line-height 1.2 / letter-spacing -0.03em. H2 20 px / 500 / -0.03em. H3 16 px / 500.
- Body 16 px / 400 / line-height 1.8 (28.8 px), letter-spacing -0.02em. Very airy.
- Captions 13 px: either Inconsolata in grey, or a 13 px / 600 label in a blue accent.

**Colour**
- Background `#ffffff`. Ink `#1a1817` (warm near-black). Body text `#635d58` (warm grey, never black). Faint UI `#c3bdbb`. Muted `#928c88`.
- Grey surfaces `#f5f5f4` and `#e7e5e4` (Tailwind "stone"). Accents are used only in illustrations (orange-red) and for small caption labels (blue `#2488f5`).

**Buttons and links**
- Top bar: "← Chapters" back link on the left; "6 min read" and "Copy" on the right, all in faint grey 16 px / 500.
- Links in body text are the body grey with an underline, no colour change.
- Pill buttons: background `rgba(26,24,23,.06)`, fully rounded, 14 px / 500, grey text.

**Visuals**
- A small centred illustration above the title, not a full-bleed hero.
- A grey callout box (`#f5f5f4`, about 12 px radius, centred text) right under the subtitle frames the chapter.
- Tables of "task → tool chips" with thin dividers. Each tool is a tiny chip with an icon.
- Figures sit in thin-bordered white cards with a carousel (1/3) and arrows.
- A wireframe chart (diverge → converge) drawn as a light blue area chart.

**Motion**
- `fade-in` keyframes (opacity 0 → 1, 0.3 s ease-out, with a `--d` delay per item) on visuals. Hover states are 150 ms colour fades.
- Fixed side nav at `top: 96px` (hidden at narrow widths).

**Story**
- One narrow 575 px column, centred. Small title, one-line subtitle, grey framing box, a rule, then short sections that each open with a plain heading. The reading feels like notes from a friend: short paragraphs, then a visual, then a short paragraph.

## 2. jerryddi.com/work/exa (product design case study)

**Fonts**
- Headings in Helvetica Neue (`helveticaNeue`, self-hosted): H1 27 px / 500 / -0.6 px; H2 21 px / 400 / -0.6 px; H3 14 px / 400.
- Body and meta in TWK Lausanne at 14 px / line-height 1.4. Code in Geist Mono 14 px.
- Handwritten annotations in "Nothing You Could Do" (a Google Font), 15 px, or 27 px for a pulled user quote, always in grey `#928d8d`.

**Colour**
- Background `#fcfcfc`. Ink `#000` for headings, `#242424` for body. Muted `#928d8d`. Grey fills `#f4f4f4` and `#d9d9d9`.
- Colour comes only from the product screenshots (Exa's blues), never from the page chrome.

**Buttons and links**
- No buttons. A "Back" link and a sticky table of contents (`sticky; top: 32px`) at 12 px: the current section in black with a small black square, the rest in grey.
- Meta row (Role / Timeline / Team / Software): grey 14 px labels, each value in a light grey chip (`#f4f4f4`).

**Visuals**
- An animated collage of image tiles as the hero, with the title small in the top-left.
- Big product screenshots in light-grey frames, edge to edge across the text column.
- Three phone-sized cards side by side, then a thin bracket line under them with a handwritten conclusion ("these users aren't engineers" style): the annotation is the takeaway.
- Numbered step cards (01 to 04) in grey boxes with a bracketed title.
- Code output in a grey `#f4f4f4` block with line numbers.

**Motion**
- Tiles transition on hover (`opacity .3s cubic-bezier(.23,1,.32,1)`); the hero mosaic animates in.

**Story**
- Small grey section label ("Overview", "The Problem", "Research") above a sentence-long H2 that states the point. Then 2 to 3 lines of grey body text, then a big visual. The handwritten note under each visual tells you what to take away. Problem → research quote → exploration → solution → quality-of-life fixes → outcomes.

## 3. rachelchen.tech/projects/openai (product design case study)

**Fonts**
- Headings in Libre Baskerville (Google Font): H1 36 px / 400 / -0.02em; H2 28 px / 400 / -0.02em; H3 18 px / 400.
- Body and meta in TWK Lausanne 15 px / 1.5. Mono labels in Geist Mono / DM Mono ("THE STACK" diagram label). Crimson Pro is loaded for italic asides.

**Colour**
- Background off-white with a fine grain texture (about `#f4f4f4`). Ink is a slate blue `#32404f`, not black. Muted text is the same slate at 60% opacity; nav and footer links at 40%.
- One accent: orange `#e65f2e` for the active table-of-contents item and the highlighted block in a diagram. Visual placeholders are slate at 10% opacity; videos load on a peach tint `rgba(233,141,52,.31)`.

**Buttons and links**
- Top-left breadcrumb "← Work / OpenAI x Hardware". Fixed left table of contents, 15 px, grey at 40%, active item orange with a small square.
- Social links and "Email" are plain grey text, no buttons.

**Visuals**
- A wide gradient hero card with the project name in white.
- Meta in three columns (Collaborators / Timeline / Scope) with grey labels.
- Each section: a grey "Overview"-style label, a serif H2 question or claim, one grey lede, then a three-column grid of short bold label + grey sentence.
- Diagrams drawn as simple grey boxes on a slate-10% panel with one block in the orange accent.
- Core flows: a large grey media frame on the left, a short bold title + grey sentence bottom-aligned on the right.

**Motion**
- `.media-fade`: media fade in from `opacity: 0; filter: blur(6px)` to sharp when loaded. A word-by-word `stream-word-in` (blur 5 px → none) for some text. The nav has a progressive blur when sticky.

**Story**
- Problem → opportunity → solution → core flows → onboarding → research → form factors → prototyping → decisions → constraints → reflection. Each section claim is a serif sentence, and each claim gets one visual.

---

## Shared principles

1. **Small type, lots of air.** Headings are 20 to 36 px, never huge. Body is 14 to 16 px with line-height 1.4 to 1.8.
2. **Grey does the work.** Body text is a warm or slate grey; only headings are full ink. Grey fill boxes (`#f4f4f4` to `#f5f5f4`) hold callouts, chips, code and diagrams.
3. **One accent, used for "you are here".** Orange for the active TOC item (Rachel), black square (Jerry), blue caption labels (agentiquette).
4. **A section is label → claim → 2 lines → visual.** The grey label names the step, the heading states the point, the visual proves it.
5. **The visual carries the detail.** Text stays short because the screenshot, diagram or annotation shows the rest.
6. **Annotations are the takeaways.** Handwritten grey notes (Jerry) and grey callouts (agentiquette) say what to notice.
7. **Navigation is quiet.** Breadcrumb back link, sticky TOC in small grey type, no buttons.
8. **Motion is soft and once.** Fade or blur-to-sharp on entry, short hover fades, nothing loops.

## How it maps to Jazz's site

| Pattern | In the narrative mock (`mocks/narrative-v1`) |
|---|---|
| Fonts | Libre Baskerville for headings (Rachel's, and already in your redesign); Geist for body and meta, the closest free match to TWK Lausanne and Helvetica Neue; Geist Mono for small labels; Caveat for handwritten annotations (agentiquette loads it; close to Jerry's "Nothing You Could Do"). Your cursive name stays in Mrs Saint Delafield. |
| Colour | Dark by default: your redesign's night navy `#1c2331`, ink `#e7e3d9`, grey body `#a9adb5`, grey panels `#252c3a`. Light: off-white `#f6f5f3`, slate ink `#2f3b48`, warm grey body `#635d58`, panels `#ecebe8`. One accent for "you are here" and markers: peach `#e9a48f` at night, burnt orange `#d4572a` in light. |
| Callouts | Problem, Decision and Result each sit in a grey panel. Decision is shown as "before → after", with the old choice struck through. |
| Impact | A stat row: big serif number, small grey line under it. |
| Visuals | Grey frames with a small mono label and your italic "Visual:" note as the caption, plus a handwritten annotation saying what to notice. |
| TOC | Fixed left TOC from 1100 px, grey, with the active item in the accent and a small square. |
| Motion | Blocks fade up from 8 px with a 4 px blur when they scroll into view; takeaways appear one after another. Off under `prefers-reduced-motion`. |
| Story | Every case study: label → claim heading → two lines → visual, in the impact-first order from `docs/case-studies-tight.md`. |
