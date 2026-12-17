---
title: Home copy for the cynthia-style mock (mocks/cynthia-v1)
updated: 2026-12-07
---

<!--
Read by mocks/cynthia-v1/app.js. Layout modelled on cynthwang.com/projects (structure only; every word here is Jazz's).
Work cards, links and blurbs come from content/home-prose.md (# Cards, # Links). Overview fields come from content/case-overviews.md.
Write-ups come from content/<id>-case-study.md when the file exists (autodesk, hack-western today).
Sources for the words below: content/home-mix-d.md (picked messaging) and lib/projects-data.ts (side projects).

- `# Intro`: paragraphs; [text](#card-id) opens that card's popup, [text](https://...) is a normal link.
- `# Recent`: `- card id · Kind · Year` rows; the name and the line under it come from the card (Title, Blurb).
- `# Tabs`: `## Tab name` then `Dot:` (a colour) and `- card id · Year` rows. Ids from home-prose Cards or `# Side projects` below.
- `# Thumbs`: `card id: path` grid thumbnail overrides (the path is served as written, not under /public).
- `# Side projects`: same Key: value cards as home-prose. A side project has no popup write-up; Link opens in a new tab.
-->

# Name

Jasmine Gu

# Motif

Your motif goes here

# Intro

Hi, I'm Jasmine. I'm an engineer at heart, and I love tech for how far it reaches. I like building things that keep growing after I leave: software used by millions on [Autodesk Fusion](#autodesk-eng), communities like [Hack Western](#hack-western) and the [Ivey Product Society](#ivey-product), and the [little tools](#tools) I make whenever something bugs me.

Off the clock you'll find me playing Catan (very competitively), at poker club or Hip Hop Western, or traveling (not vacationing, there's a difference).

# Recent

Title: Most recently
- autodesk · Product · 2026
- autodesk-eng · Engineering · 2026
- tesla · Engineering · 2025
- intuit · Engineering · 2024

# Tabs

## Work
Dot: #4f8f8a
- autodesk · 2026
- autodesk-eng · 2026
- tesla · 2025
- intuit · 2024
- stealth-startup · 2023
- omers · 2023
- metaverse · 2023

## Side projects
Dot: #c08a5b
- tools · 2026
- tldw · Hackathon
- brewmates · Hackathon
- rbc-leap · Case
- ubereats · Case
- compass-food-bank · VBA

## Community
Dot: #7d86c4
- hack-western · 2026
- ivey-product · 2 years

# Side projects

## tldw
Title: TLDW
Role: Best Build with Co:Here
Blurb: Summarizing and classifying YouTube videos.
Image: /projects/technical/tldw.png

## brewmates
Title: BrewMates
Role: Coffee chat app
Blurb: Helps students approach people at networking events with more confidence.
Image: /projects/technical/brewmates.png

## rbc-leap
Title: RBC LEAP
Role: Design thinking project
Blurb: User research and design thinking for LEAP.
Image: /projects/pm/leap.png

## ubereats
Title: UberEats
Role: Ivey Product Society
Blurb: Educational bootcamp for product design.
Image: /projects/pm/ubereats.png

## compass-food-bank
Title: The Compass Food Bank
Role: VBA automation
Blurb: VBA automation for task scheduling, so less of it has to be done by hand.
Image: /projects/pm/compassfoodbanklogo.png
Link: https://thecompass.ca/

# Slides

<!-- Shown inside the popup. `- file · what the slide says` in order. Recording and Prototype are optional. -->

## ubereats
Folder: /projects/pm/ubereats
- 00.jpg · Uber Eats grocery. WPS Product Review, Jasmine Gu, February 17, 2024
- 01.jpg · Mission statement: To make eating well effortless for everyone, everywhere
- 02.jpg · Mission statement with the grocery feature: consumers can order and schedule groceries at any time from any place
- 03.jpg · Challenges UberEats faces: limited selection, concerns over quality and hygiene, and missing the experience of shopping in person
- 04.jpg · 47.5% of Canadians aren't willing to pay delivery and service fees
- 05.jpg · 47.5% of Canadians aren't willing to pay delivery and service fees, and there is a 10% markup on grocery prices in the app
- 06.jpg · Despite these challenges, why do users use UberEats Groceries?
- 07.jpg · Why users use UberEats Groceries: convenience and saving time
- 08.jpg · Convenience is the most important factor for consumers
- 09.jpg · User pain points: time-consuming and ineffective
- 10.jpg · Pain point one, order incompleteness: users may search for items that aren't offered or forget items
- 11.jpg · Pain point two, decision paralysis: duplicates of similar items with subpar descriptions
- 12.jpg · Pain point three, inefficient reordering: users add items to the cart by hand for every order
- 13.jpg · What should UberEats build to improve the grocery ordering experience?
- 14.jpg · Goals: clear up stock, availability and price, reduce duplicates and unclear labelling, and save frequently bought items
- 15.jpg · Value proposition: a grocery list feature that saves time re-ordering frequently bought items
- 16.jpg · Product prototype, shown on two phones
- 17.jpg · Prototype: Grocery home with featured stores
- 18.jpg · Prototype: Your Lists, with no list made yet
- 19.jpg · Prototype: Create List, empty form
- 20.jpg · Prototype: Create List, filled in as Basic List
- 21.jpg · Prototype: choosing a store for the list
- 22.jpg · Prototype: List Details with Food Basics selected
- 23.jpg · Prototype: Food Basics store page with best sellers
- 24.jpg · Prototype: one item added to the list
- 25.jpg · Prototype: three items added to the list
- 26.jpg · Prototype: Basic List, with the option to make an order or save the list
- 27.jpg · Prototype: Your order, with one item selected
- 28.jpg · Prototype: Your order, with every item selected
- 29.jpg · Prototype: Delivery Details and the order total

## rbc-leap
Folder: /projects/pm/rbc-leap
Recording: /projects/pm/rbc-leap/walkthrough.mp4
Recording poster: /projects/pm/rbc-leap/walkthrough-poster.jpg
Prototype: https://embed.figma.com/proto/TItO4qnPpXbOTbgmQntyPH/Untitled?page-id=0%3A1&node-id=188-1059&starting-point-node-id=116%3A1174&scaling=scale-down&hide-ui=1&embed-host=share
- 01.jpg · Recidivism: the tendency of a convicted criminal to re-offend
- 02.jpg · 41% return to prison
- 03.jpg · Why do offenders return to prison?
- 04.jpg · Meet Steve: released from prison at 22, can't find work, and struggling to find his place in society
- 05.jpg · The problems Steve is facing: unemployed, debts to pay, no credit and a financial crisis
- 06.jpg · How Steve is feeling: uncertain, hopeless, lonely and abandoned by society
- 07.jpg · Steve also feels regretful, wants a second chance and doesn't know where to start
- 08.jpg · Introducing LEAP, guiding Steve to find his way
- 09.jpg · Steve's journey with LEAP: starter guides, resource hub, job preparation and success stories
- 10.jpg · Steve feels lost coming out of prison, so he begins with the starter guides
- 12.jpg · Steve feels ready to look into more opportunities in the resource hub
- 15.jpg · A curated job opportunity, with wage subsidy programs and subsidized employers
- 16.jpg · Steve has applied but is being ghosted by employers, so he moves to job preparation
- 17.jpg · Guided resume building with an AI assistant, adding volunteering experience
- 18.jpg · Guided resume building with an AI assistant, going to the resource hub instead
- 19.jpg · Interview assistant with curated questions, feedback and rewatching
- 20.jpg · Steve feels demotivated from a long job search, so he hears success stories
- 22.jpg · LEAP has guided Steve to get his life back on track
- 23.jpg · How Steve is feeling now: valued, recognized, hopeful and unwilling to return to crime
- 24.jpg · Meet the new Steve: working in construction, financially stable, with a place in society
- 25.jpg · LEAP strives to lower recidivism rates and promote rehabilitation
- 26.jpg · LEAP: guiding past offenders to find their way
- app-1.jpg · App: Explore our Tools
- app-2.jpg · App: Starter Guides
- app-3.jpg · App: resume form
- app-4.jpg · App: cover letter template
- app-5.jpg · App: interview practice recording
- app-7.jpg · App: Edit Profile

# Thumbs

<!-- Grid thumbnail overrides, `card id: served path`. Intuit's poster is a black first frame; this is the video at 4s. -->
intuit: /mocks/cynthia-v1/thumbs/intuit.jpg

# Decks

<!--
Extra decks under the cover image in a popup. `## card id / any name`, a Title, then either `Same as: card id` to reuse that card's
# Slides, or Folder + `- file · what the slide says` rows. Ratio is the slide shape. Metrics is Session 6 of the fellowship,
without the fellows' own Beeper presentation (slides 2 to 9 of the original).
-->

## ivey-product / metrics
Title: Example educational: Session 6, Metrics
Folder: /projects/pm/metrics
Ratio: 16 / 9
- 01.webp · Session 6: Metrics
- 02.webp · Last week: defining your problem, fitting a solution and MVP scope. What would have to be true for you to say your MVP worked?
- 03.webp · “We’ll know our MVP worked if blank happens within blank weeks”
- 04.webp · Metrics are about turning hypotheses and experiments into something measurable
- 05.webp · Types of metrics: funnel stage, leading vs lagging, input vs output, vanity vs actionable, and guardrail
- 06.webp · AARRR, where are we measuring in the user journey? Acquisition, activation, retention, revenue and referral
- 07.webp · Leading vs lagging, when does the metric tell us something? With a Quizlet example
- 08.webp · Input vs output, how much control do we have? With a Spotify example
- 09.webp · Vanity vs actionable, is the metric useful? With an example of an app with 1 million downloads
- 10.webp · Guardrail metrics, what are we protecting? With a YouTube Shorts example
- 11.webp · What metrics should be used to measure success?
- 12.webp · Mystery launch: 100M signups in 5 days, number one app globally, 60M DAU. Is it successful, and which social app might it be?
- 13.webp · Other statistics: 34% D7 retention, 21% D14 retention, 70% never posted, 27% of posts get zero replies
- 14.webp · Case 1: Instagram Threads
- 15.webp · How did they GTM?
- 16.webp · Threads GTM strategy: one-tap account creation, follower import, cross-app notifications, account deletion locked. What are the benefits of each feature?
- 17.webp · Threads GTM strategy, with the benefits: less signup friction, a solved cold start problem and less visible churn
- 18.webp · Threads GTM strategy: a very aggressive launch model, measured by adoption velocity
- 19.webp · Retention metrics: estimated D1 to D30 retention, with DAU dropping 50 to 60% within 2 weeks
- 20.webp · Is Threads a Twitter competitor, an Instagram extension, a real-time news network, a creator amplification tool or text-based Reels?
- 21.webp · What is the core product feature, why did Instagram build Threads, and what job is it hired to do?
- 22.webp · Frictionless, high-frequency cultural commentary: low friction to reply, high signal content and visible social reward loops
- 23.webp · How would you launch Instagram Threads? What metrics would you measure?
- 24.webp · What could be their north star?
- 25.webp · Choose your top 3 metrics, from a long list of activation, engagement, retention and vanity metrics
- 26.webp · North star options: weekly contributing users and conversations per DAU
- 27.webp · If Threads’ value is public conversation: activation, engagement and retention metrics
- 28.webp · Leading metrics and lagging metrics for Threads

## ivey-product / airbnb
Title: Example case: Airbnb case files
Folder: /projects/pm/airbnb-case
Ratio: 16 / 9
- 01.webp · Exhibit A, company context: founded in 2008 by a team of 3 to 5 with design and engineering backgrounds
- 02.webp · Exhibit A, technical and resource constraints: limited engineering, basic infrastructure, minimal marketing budget
- 03.webp · Exhibit A, geographic realities: listings concentrated in New York City and San Francisco, with uneven photo quality
- 04.webp · Hotels, hostels, Craigslist and Airbnb compared on price, predictability, trust and novelty, with average prices and ranges
- 05.webp · San Francisco hotel rates from $160 to $260, with brand signal. Hotels command higher prices largely due to predictability
- 06.webp · Exhibit R, Craigslist sublet listings: high perceived risk, low price
- 07.webp · Exhibit S, hostel landscape in San Francisco, 2009: three hostels from $38 to $55 a night
- 08.webp · Exhibit T, simulated survey of 150 travelers: 88% say photos heavily influence their decision, 14% trust individual hosts by default
- 09.webp · Established options: strengths and weaknesses of hotels, hostels and Craigslist sublets
- 10.webp · Exhibit C, user interviews: quotes from guests who browsed listings but did not book
- 11.webp · Monthly funnel: about 1,500 visitors, 1,100 searches, 750 listing views, 180 booking attempts and 35 completed bookings
- 12.webp · Behavior on listing pages over the last 30 days, with additional notes
- 13.webp · Persona 1, the conference traveler, and persona 2, the budget explorer
- 14.webp · Persona 3, the first-time solo traveler, and persona 4, the group planner
- 15.webp · Host landscape and behavioral segmentation
- 16.webp · Core functionality, platform capabilities, and what is not present or very limited
- 17.webp · Maps of listings in New York City and San Francisco
- 18.webp · An early Airbnb homepage with neighborhood guides
- 19.webp · The original AirBed and Breakfast homepage
- 20.webp · An early AirBnB homepage with a search box and featured listings

## ivey-product / ubereats
Title: My UberEats presentation
Same as: ubereats

# Popup

Features: What I worked on
Write-up soon: Full write-up coming soon.
Scroll: scroll for more ↓
Visit: Visit
