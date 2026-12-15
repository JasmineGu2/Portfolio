---
title: Copy for the bento mock (mocks/site-bento-v1)
updated: 2026-12-10
status: DRAFT
---

<!--
DRAFT: placeholder copy written for the mock, built only from content/home-cynthia.md (# Intro) and notes/intent.md.
Rewrite anything that doesn't sound like you.
Read by mocks/site-bento-v1/bento.js. The name comes from content/home-cynthia.md (# Name); the social links from
content/home-prose.md (# Links; a link to "#" is skipped).

- `# Intro`: one paragraph per blank-line block. **bold** words show in near-black, the rest in light grey.
  "digital garden" gets the dotted underline.
- `# Nav`: the grey words in the pill, `- Word · #card-id` (the word scrolls to that card).
- `# Cards`: `## card-id` then Key: value lines.
  Label: the small grey "Section · Name" line. Link: where the card goes (empty = not a link, no ↗).
  Image: a served path. Kind: shot (screenshot inset, bleeding off the corner), phone (tall screenshot, bottom bleed),
  logo (small, centred), photo (full bleed), laptop (the stickered lid), reading (text list below).
  Caption: photo cards only, the little white tag bottom-left; copied from content/about-photo.md. Empty = no tag.
  Alt: what the image shows, for screen readers.
  Place: top (beside the intro) or below (the rows of three).
-->

# Intro

Hi, I'm **Jasmine** 👋 Welcome to my **digital garden** 🌱 I love tech because of how far it reaches, and I like leaving things that keep **growing**. Most recently I was a platform PM at **Autodesk**.

Off the clock you'll find me playing **Catan** (very competitively), at **poker club** or **Hip Hop Western**, or **traveling**.

I also **build little tools** whenever something bugs me.

# Nav

- Work · #autodesk
- Play · #garden
- Reading · #reading
- Tools · #job-bot

# Growth

<!-- Used by mocks/site-bento-v2 ("stuff as it grows"): every card shows how grown it is. DRAFT.
`card id: stage` where stage is planted, growing or evergreen. The three stage words and the legend are below. -->
Legend: Everything here is at a different stage of growing.
planted: 🌱 just planted
growing: 🌿 growing
evergreen: 🌳 evergreen
autodesk: evergreen
tesla: evergreen
hack-western: evergreen
ivey: evergreen
garden: growing
job-bot: growing
shortcut: growing
reading: growing

# Cards

## autodesk
Label: Work · Autodesk
Kind: shot
Image: /public/work/autodesk-pm-still.jpg
Alt: ADP Studio, the SQL editor in Autodesk's Data Portal
Link: /mocks/site-planting-v1/#autodesk
Place: top
Wide: yes

## garden
Label: Play · My digital garden
Kind: laptop
Alt: My laptop lid, covered in stickers
Link: /mocks/macbook-desktop-v1/?intro=0&open=1
Place: top

## night-market
Label: Play · Photos
Kind: photo
Image: /public/gallery/moment-night-market.png
Alt: Jasmine smiling on a balcony at night above a lit-up night market, in a white dress and light blue shirt
Caption: above a night market
Place: top

## tesla
Label: Work · Tesla
Kind: shot
Image: /public/work/teslagif-poster.jpg
Alt: Tesla
Link: /mocks/site-planting-v1/#tesla
Place: top

## job-bot
Label: Tools · Job bot
Kind: phone
Image: /public/about/tools-created/job-bot.webp
Alt: Telegram message from my career bot listing new job postings with cohort, resume type and company notes
Link: /mocks/macbook-desktop-v1/?intro=0&open=telegram
Place: top

## reading
Label: Reading · Some reads I love
Kind: reading
Place: below
- Hooked: how to build habit forming products
- Drive, Daniel H Park
- How to Love Better

## hack-western
Label: Community · Hack Western
Kind: logo
Image: /public/work/hack-western.png
Alt: Hack Western logo
Link: /mocks/site-planting-v1/#hack-western
Place: below

## barcelona
Label: Play · Photos
Kind: photo
Image: /public/gallery/moment-barcelona-batllo.png
Alt: Jasmine from behind in a red sweater and striped scarf, looking across the street at Casa Batlló in Barcelona
Caption: Casa Batlló, Barcelona
Place: below

## ivey
Label: Community · Ivey Product Society
Kind: shot
Image: /public/work/ivey-product-cover.jpg
Alt: Ivey Product Society's Product Management Fellowship Program, applications open
Link: /mocks/site-planting-v1/#ivey-product
Place: below

## shortcut
Label: Tools · One-tap work setup
Kind: shot
Image: /public/about/tools-created/workspace-shortcut.webp
Alt: The Apple Shortcut that opens my whole work setup
Place: below

## friends
Label: Play · Photos
Kind: photo
Image: /public/gallery/moment-japan-garden.png
Alt: Jasmine and friends from behind in matching maroon jerseys at an outdoor festival
Caption:
Place: below
