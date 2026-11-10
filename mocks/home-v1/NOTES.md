# home-v1: swap panel

**Idea:** closest to the reference. Prose on the left, one sticky cream card on the right that swaps to whatever link you hover or focus, then returns to "Highlights" (Autodesk + Hack Western) after 350ms.

**Differs from current home:** no video tiles, no bento. Name, tagline, five prose paragraphs, small links row. Card has a fixed height (no layout jump), 150ms crossfade, reduced motion respected. Phone: card stacks under the prose; tap updates it and scrolls only if offscreen.

**Look at:** the Tesla hover shot, the underline going warm-muted to darker on hover, and Tab through the links (blue focus ring, card follows focus). Moving the pointer onto the card holds it, so "Read more" stays clickable.

**Missing from content/home-prose.md (hardcoded in a `UI` const at the top of the script, should move to the md):** the "Highlights" label, the "Read more ↗" text, and which two cards are the default (autodesk, hack-western). Fonts load from Google Fonts, not local files.
