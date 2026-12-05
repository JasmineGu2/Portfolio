# Apps v1 · desktop of apps

The v32 desktop stays the home. Side projects sit on the desktop as pixel app icons. Work shows up as a "badges" window, like an achievements panel. Clicking an icon opens its listing in the app window.

- **Intro window:** name, the thesis and the sub line.
- **Badges window:** badges grouped by place. The first four places in the file (Tesla, Autodesk, Autodesk Fusion, Hack Western) get full cards with navy header bars, so Tesla and Autodesk lead. The other places are compact rows below them. Each badge has a small medal: checkered if an app uses it, hollow if none does. A pip shows for each app that uses it.
- **Desktop icons:** 16x16 pixel icons drawn as inline SVG from maps in `apps.js` (no image files). Apps with `Status: check` get a small tag using the "Status check" label.
- **App window:** icon, name, Does, screenshot if there is an `Image`, then Problem, Built with, Uses and "Read the story". Uses chips are the same badge chips, each tagged with the place where she earned it.
- **Cross-highlighting:** hovering or focusing a badge lights the apps that use it and dims the rest. Hovering an app lights its badges. Clicking a badge pins the highlight, which phones need because they have no hover. Escape clears it.
- `#app=<id>` opens an app. With no hash, the first app opens.
- On a phone the order is intro, icons (3 columns), the open app, then badges. Tapping an icon scrolls to the app window.

## How it reads content

- `apps.js` fetches `/content/apps-concept.md`. It strips the front matter and `<!-- -->` comments, then splits the file into `#` sections. `##` blocks in Badges and Apps become records built from `Key: value` lines and `- ` badge lines. `# Labels` supplies every window title and label.
- Values that contain `TODO` are dropped. Ask Jazz's Problem is a TODO, so that row doesn't show.
- `Uses` is matched against whole badge texts, not split on commas, because "Google Sheets, Slack and cron integrations" has commas in it.
- Image paths get a `/public` prefix.
- The name, the window prompt, the status line and the footer links come from `content/home-prose.md` + `home-mix-ascii` + `home-mix-p`, loaded through `mocks/home-shared/load.js`, the same way v32 does it.

Serve the repo root (`npx serve .`) and open `/mocks/apps-v1/`.

## Open questions

- I picked featured places by file order (first four). Should that be a `Featured:` line in the content file instead?
- NFC Walk and Remote PC have no `Uses`, so they never light up from the badges. Is that the intended story ("pure play"), or should they lean on a badge?
- Several badges are used by no app (most Tesla and Fusion ones), so they show hollow medals. Some readers may take hollow to mean "less", and those are her strongest jobs. Should medals show the same for every badge?
- Ask Jazz has no Problem or image yet, so its listing is short.
- Pixel icons are my guesses (dashboard, robot, speech bubble, bolt, walker, two screens).
- The "Earned at" label only shows as a tooltip on badge chips. In the app window the chips show the place name with no label in front. Is that clear enough?

## Shots

`shots/desktop.png` (1440x900), `shots/phone.png` (390 full page), `shots/open.png` (`#app=ask-jazz`), `shots/hover.png` (a badge hovered with Deep Work open).
