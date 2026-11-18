# home-v24: tiled desktop

**Idea:** v21's ASCII-desktop motif, but the windows are tiled edge to edge (i3/bspwm style, 10px gaps) so the whole home page fits one screen, with a colour per window.

**Differs from v21**
- No page scroll on desktop (>=901px): 1440x900 and 1280x800 both measure scrollHeight == innerHeight. Windows never need to scroll inside themselves at those sizes.
- Layout: left column = intro (blue) over `~/experience` (orange); right column = preview with video (green, bar colour rotates per card: blue, orange, amber, pink) over currently (amber) and highlights (pink); polybar-style status bar pinned at the bottom.
- Every window has a solid coloured title bar. Desktop is a blue-lilac to peach wash with a faint dot grid.
- Colour carried through: prose links cycle blue/orange/green/plum with inverted hover; experience year column is a coloured pill and the row inverts to its colour on hover; currently and highlights rows are tinted with matching square markers; status bar has coloured segments (blue place, coloured link chips, amber date).
- The rec note is now a floating window anchored bottom-right above the status bar (Escape or a click outside closes it); it no longer expands inside the list.
- Preview card is laid out wide: two cards side by side at rest, media left and text right on hover.
- Phone (<=900px) stacks the windows and scrolls normally; the rec note becomes a bottom sheet.
- Copy is unchanged: still from content/home-prose.md + home-mix-ascii.md + home-mix-m.md.

**Palette:** blue #0e3b8f, orange #ed3801 (text-safe #c32f00 on white), green #1f7a4d, amber #f2b83b (dark ink text), pink #f3a8b9 (dark ink text, #a3345f when used as text on white). Pale tints for row backgrounds. Title-bar text is white on blue/orange/green and ink on amber/pink, all above 4.5:1.

**Look at:** the 1280x800 fit (intro is the tightest window), the rec popover covering the highlights window, and whether the amber/pink bars feel too sweet next to the blue.

Screenshots: `shots/` (script `shots/shoot.mjs`).
