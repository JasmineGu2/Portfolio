# home-v27: Brick terminal

**Idea:** v24's tiled desktop, but every window is a LEGO brick, with a light ASCII/terminal layer on top. Warm, not neon.

## Differences from v24
- Studs on top of every title bar (and the rec note): masked round-topped studs, dark outline, bar colour, small plastic highlight. They follow the bar colour, including the preview window as it rotates per card.
- Chunky 2px dark outlines, 6px radius, hard offset shadow (no blur), a faint stud-grid baseplate behind.
- Press feel (120ms): experience rows, year pills, Read more, Leave me a rec, Pin it and status links drop 1px on hover and 3px on press while their under-shadow shrinks.
- ASCII layer: the name is block-letter art built in JS from `d.name` (5x6 font drawn with the half and full block characters, amber offset shadow; falls back to plain text for unknown letters), a `├───┤` box-drawing rule under the tagline, `┌ label ┐` corners on card labels, a block cursor in place of the underscore, round studs as list bullets.
- Status bar segments are flat 1x2 tiles (outline, under-shadow, top highlight line).
- Title bars: blue, red, green, yellow, orange (Jazz's #0e3b8f and #ed3801 family). Preview window rotates green / blue / red / yellow / orange per card. Pink is gone from bars.

## Palette
Blue `#0e3b8f`, brick red `#d4161c`, green `#1f7a4d`, amber `#f2b83b`, orange `#c32f00` (text-safe; `#ed3801` only on bullets), line `#1b1a22`, paper `#fbfaf8`. White text on bars is 4.5:1 or better; yellow bar uses ink text.

## Look at
Studs on the bars, the block-letter name, row hover on `~/experience`, the rec note (its top bar text is clipped as in v24).
