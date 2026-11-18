# home-v26: pastel windows, overlapping desktop

Idea: v21's semi-ASCII desktop, but every window has its own pastel fill and the whole thing fits one screen (no page scroll at 1440x900 or 1280x800).

## Differs from v21
- Desktop is oat (#eadfcb) with a faint blue dot grid; windows overlap a little (card over the intro, currently over the card, highlights over experience) with small offsets.
- Three columns instead of one long column: intro | preview card + currently | experience + highlights. xp moved out of the intro window into its own window (DOM reordered; JS unchanged).
- Rec note is now a fixed floating window (pink title strip, hard blue shadow) over the layout, not an expanding block.
- Status bar fixed to the viewport bottom, coloured segments (blue / mint / yellow).
- Under 900px it is a plain stack, no overlaps, normal scroll. Bunny hides on short viewports (<=860px).

## Palette
Windows: blue #dcebfa (intro), butter #fbefb4 (preview), peach #fddfcc (currently), mint #cfeedd (experience), lilac #e5dcf7 (highlights). Ink #1d1a2b. Selection and prompt: #0e3b8f. Name: #ed3801 (large text). Highlight markers: #ffe55c, #ffa6cc, #86e3ae, #ffb36b with ink text.

## Look at
Hover an experience row (card + video swap), the "Leave me a rec" popover, overlaps at 1280 vs 1440.
