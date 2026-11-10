# home-v7: margin notes + blueprint accents (on cream)
Idea: home-v3's margin notes, with the margin turned into the annotation column of a technical drawing. Cream page and readable prose stay; the blueprint shows up only as accents.

Changes vs v3:
- Margin column sits on a faint blue grid strip (dashed left edge). Prose never touches the grid; the index and notes sit on solid cream sheets.
- Hover or focus a link: a dashed blue leader line (dot at the link, tick at the note) crosses the gutter to a note in a thin #1f3fd8 box with corner ticks and a boxed mono title block "FIG. 02 · TESLA" (running number + card title, built from card data).
- Fixes v3 bugs: the gutter and margin count as part of the note (450ms close delay), so the pointer can reach "Read more" (verified with Playwright). The index is hidden fully while a note shows, so nothing overlaps.
- Tagline restored under the name. Name in #ed3801. Dashed hairline with dimension ticks under it. Numbered index (01, 02...) in mono blue. Links row in mono uppercase; link hover underline turns blueprint blue. Keyboard Enter on a focused link opens its card.
- Kept: phone accordion (note box with ticks inline), keyboard focus, Esc, reduced motion.

Look at: shots/desktop-default.png (grid strip + index), shots/desktop-hover-tesla.png (leader + callout), shots/desktop-hover-readmore.png (pointer inside the note), shots/phone-tesla-open.png.
Needs a server at the repo root (loader fetches /content/home-prose.md). No copy is typed in the mock; all text comes from content/home-prose.md.
