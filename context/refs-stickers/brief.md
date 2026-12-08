# Sticker board that peels onto a to-do list (ref, saved 2026-12-08)

Jazz's pick for the motif style: minimalist, die-cut stickers with white borders and soft shadows on a light grey canvas.
Her twist: the stickers go onto a **MacBook lid**, not a to-do list. Then the rest of the site follows Cynthia's structure (context/refs-cynthia).

Files here: sticker-board-keyframes.jpg (6 frames), sticker-board-poster.jpg, sticker-board.mp4.
Source: https://kitesmotion.com/a/sticker-board-that-peels-onto-a-to-do-list-221074 · https://x.com/workcinprogress/status/2112800799361221074

## Interaction (from the brief she pasted)
- Hover a sticker: its corner lifts (peel curl via clip-path, gradient for the sticker's back).
- Drag: peels off, follows the cursor, rotation from velocity.
- Drop on the target: slap down with a squash, shadow tightens, a "thwack" sound. The board spot shows an empty outline.
- RESET button: all stickers fly back, staggered.
- Reduced motion: fades or instant changes. Rapid input must not queue animations. Transform/opacity only.
- The brief names both GSAP Draggable and Framer Motion; pick one when building for real (mocks are vanilla JS).

## Note
The reference uses a Hello Kitty sticker. Jazz's version uses her own sticker designs (no real characters or brands).
