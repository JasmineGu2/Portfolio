# Home v12 · messaging D · work, then what's not on my resume

**What it tests:** the words, not the layout. v9 to v12 are the same page (v5's swap panel + blueprint); only the copy file changes.
**Copy:** `content/home-mix-d.md`, layered over `content/home-prose.md` by `mocks/home-shared/load.js` (`MIX` constant in index.html).
**Differs from v5:** the work videos are back: hovering a card with a `Video:` line plays its clip (muted, looping, loads only when shown; reduced motion gets the still). The resting panel's label, cards and "Read more" text come from `# Panel` in home-prose.md. A small tag bottom-left names the mix.
**Shots:** shots/rest.png, shots/hover.png (script: mocks/_shots/shoot-v9-12.mjs; run with PW_CHANNEL=chrome, since Playwright's own Chromium can't play the MP4s).
