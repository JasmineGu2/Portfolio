# home-v29: Baseplate desktop

Idea: v24's tiled desktop, but the desktop is a LEGO baseplate and the windows are tiles snapped onto it, with ASCII window chrome.

## Differences from v24
- Background: sage-green baseplate, 24px stud grid (ring + tiny highlight, low contrast). Gap 12px, windows start on the grid.
- Windows: 3px corners, 2px border in the bar colour, solid 6px offset shadow (one stud deep) instead of a soft blur.
- Title bars: `[■] title ──────── [_][□][x]` (chars only; collapses to `[x]` under 1380px wide, hidden on phone). Preview and rec note get the same chrome.
- Experience rows: 1xN bricks (tint body, coloured lip underneath). The year is a rounded coloured stud. Hover presses the brick down 2px and fills it.
- Name: stud-dot texture on the letters, amber + orange bricks stacked behind.
- "currently"/highlights bullets are round studs; "Read more" is a pressable brick.
- Status bar: a long flat tile with a row of studs between segments.

## Palette
v24's blue #0e3b8f, orange #ed3801 / #c32f00, green #1f7a4d, amber #f2b83b, pink #f3a8b9 / #a3345f, plus baseplate #cfe2c0 (studs #dcebcd, ring rgba(54,84,43,.3)).

## Look at
1440-hover.png (brick row pressed, video playing), 1440-rec.png (note chrome), 390-full.png. Run `shots/shoot.mjs` to regenerate.
