# home-v28: Cyber ASCII

**Idea:** v24's tiled desktop with more terminal texture (double-line frames, dither, scanlines, decode-in name) and a light LEGO touch (studs, brick-lip buttons). Warm, not neon.

## Differences from v24
- Every window has a double-line frame (`border: 3px double`, the ╔═╗ look) under its title bar.
- Title bars: `▓▒░` glyphs left; a readout right (`[01]`, `[02] n=07`, `[03] 02/11`, `[04]`, `[05]`), all from data already loaded (window number, row count, card index); three LEGO studs at the far end.
- Desktop: checker dither instead of the dot grid. A static scanline overlay at 3.5% opacity (not animated).
- Name decodes in from `█▓▒░#%@/` over 0.9s, then the tagline types out; block cursor `█`. Skipped for reduced motion. Layout height is locked first, so nothing jumps.
- `~/experience`: each row gets a `█████░` recency bar (2026 = full, 2022 = one block) computed from the year. Hidden at 520px and below.
- Buttons, pills and the year chips are square with a darker lip (brick feel). `═`/`▓▒░` rule above the prose.
- Preview window is a deep warm navy panel (#1c2547) with a faint dither, amber frame around the video, amber/pink headings, amber Read more button.
- Rec note: orange title bar with glyphs and studs (moved inside the note, because overflow clipped it before).

## Palette
Same as v24: blue #0e3b8f, orange #ed3801 / #c32f00, green #1f7a4d, amber #f2b83b, pink #f3a8b9 / #a3345f on the lilac-to-peach desktop. New: navy #1c2547 (preview only), #a8760a (amber frame line).

## Look at
- Hover a row: the video plays on navy with the amber frame.
- First 2 seconds after load: the name decode.
- Contrast of pale-on-navy text and the faint `═` rule (decorative only).
