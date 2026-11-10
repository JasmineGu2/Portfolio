# home-v3: margin notes (text only)
Idea: Tufte-style sidenotes. Hover or focus an experience link and its note appears in the right margin, level with that line.
Differs from the current home: no video tiles, no images; prose column (560px) plus a 300px margin. Idle margin shows a faint numbered index of all 11 cards (title + when). On phone there is no margin; tapping a link opens the note inline under its paragraph, tap again to close.
Look at: shots/desktop-hover-tesla.png (note alignment, soft highlight on the linked words), shots/desktop-default.png (the index), shots/phone-tesla-open.png (accordion).

Index vs note: I chose "the note replaces the index" (index fades to 10% while a note shows). Highlighting an index row first and then swapping read as two things changing at once; the fade is one calm motion and the note's left rule matches the index's column. The index follows the order links appear in the prose.
Blue #0e3b8f is used only for the focus ring and "Read more". Notes close on Esc or when the pointer leaves; the note is not hoverable across the column gap (Read more is reachable by keyboard focus order via the link's href instead).
Needs a server at the repo root (loader fetches /content/home-prose.md).
