# home-v5: swap panel + blueprint accents on cream

**Idea:** home-v1 unchanged in layout and behaviour (swap, crossfade, phone stacking, focus, reduced motion), with Jazz's blueprint motif added as accents. The page stays cream and readable; the swap card becomes the blueprint sheet.

**Changed vs v1:**
- Page: very faint blue grid (8%, 96px cells) only in the side margins, masked out behind the 1120px column so no text sits on grid. Hidden on phone. Name in orange #ed3801 with a dashed hairline and end ticks under it. Links row is mono uppercase with a dashed rule and tick above it. Prose link hover/active underline turns blueprint blue #1f3fd8 (was warm brown).
- Card: deep blue #0e3b8f sheet with a fine two-level grid (80px major, 16px minor), boxed mono title block top-right ("FIG. NN · TITLE", built from card order + card title uppercased; default is "FIG. 00 · HIGHLIGHTS"), image framed with a dimension line above and cyan corner ticks, mono uppercase role · when, mono "Read more". Card is 470px tall (was 430) to fit the title block.
- Added JetBrains Mono from Google Fonts. No new copy: everything comes from home-prose.md and the existing UI const.

**Why deep, not pale:** one saturated blue block on a cream page reads as the single deliberate accent and matches her live site; pale #e8f1ff would look washed out beside cream and make the dark image frames harder to see. Pale-on-deep text is about 10:1, cyan labels about 6:1. Focus ring on card links is cyan so it shows on blue.

**Look at:** shots/desktop-hover-tesla.png (title block, frame ticks), desktop-default.png (Highlights pair), phone.png. The "02" in FIG. 02 is the card's position in the md file, so it will shift if cards are reordered.
