# apps-v3 · gadget workbench

The home page is a pegboard and workbench, in v32's style: grey paper grain, square ink-framed windows, dotted rules, uppercase spaced labels, the pixel font, the navy pixel wall and checker blocks. Navy #0e3b8f is the only accent.

- **Headline window:** Thesis (pixel font) and Sub.
- **Pegboard window ("Apps" label):** each app is a small gadget drawn in SVG with ink lines and navy and grey fills, plus a light oblique depth so the top and side faces show. Hanging gadgets sit on pegs: pager = Job Bot, walkie-talkie = Ask Jazz, NFC key tag = NFC Walk, key fob = Remote PC. Bench gadgets stand on the shelf: monitor = Spon Dashboard, control box with one big key = Deep Work. An unknown app id gets a generic instrument box.
- **Gadget hover or focus:** the gadget swings or lifts and a paper label tag appears with Name, Status tag, Does, the badges it Uses (as navy chips), Built with, and the "Open" label. The badges it uses also light up in the badge panel and the others dim, so you can see which work skills each tool came from. Hovering a badge chip does the reverse and outlines the gadgets that use it. Clicking a gadget goes to its Link.
- **Badges window:** the first two places in `# Badges` (Tesla, Autodesk) are large lanyard ID cards. The rest are smaller patch rows (Autodesk Fusion, Hack Western, ...).
- **Phone (≤900px):** a 2-column grid of gadget cards in content order, with name, Does and Uses always shown. The badges come below.

## How it reads the content
`app.js` fetches `/content/apps-concept.md`, strips the front matter and `<!-- -->` comments, and splits the file by `#` section and `##` block.
- `Key: value` lines become fields and `- ` lines become badge items. Labels are `Key: value` lines under `# Labels`.
- Any value containing "TODO" is dropped, so Ask Jazz's Problem never shows (Problem isn't shown anyway).
- `Uses` is a comma list, but one badge text has commas in it ("Google Sheets, Slack and cron integrations"). The parser matches known badge texts first, longest first, and only falls back to splitting on the next comma.
- Status `check` shows the `Status check` label ("Draft") as a dashed tag. `shipped` shows nothing.
- If an app has no Uses (NFC Walk, Remote PC), the tag and phone card show Built with instead.
- The page has no text of its own. The only text in the code is the `→` glyph.

`#focus=<app-id>` opens a gadget's tag on load (used for `shots/hover.png`).

Files: `index.html`, `app.css`, `app.js`, `gadgets.js` (drawings, keyed by app id, with `mount: hang | sit`).

## Open questions
- **ID card rule:** "first two places = big ID cards" is a rule about order. Should Autodesk Fusion merge into the Autodesk card instead of being a patch?
- **Name:** the content file has no name or nav, so her pixel name from v32 isn't on this page. Should it come from home-prose.md?
- **Empty bar:** the headline window's navy bar has no text. A path or prompt line could go there if she wants one.
- **Tag overlap:** the bench tag covers part of the neighbouring gadget while it is open. It's fine for hover, but placing it above the bench would avoid it.
- **Screenshot artifact:** in `shots/phone.png` the grain overlay changes tone partway down. The grain layer is `position: fixed`, and the full-page capture shows it at viewport height. A real phone doesn't show this.
