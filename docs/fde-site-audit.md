# Portfolio audit and FDE rewrite: jasminegu.com

Date: 13 December 2026
My site: https://www.jasminegu.com (the live version; your local redesign in `app/(site)` is covered where it differs)
Positioning: forward deployed engineer (FDE), also solutions engineer and customer engineer
Name in search: Jasmine Gu
Market: Toronto now, looking in New York and the Bay Area (taken from your homepage)
References:
- Jerry Di, https://jerryddi.com (product designer)
- Minh N. Do, https://iamminhdo.com/work (startup operator: founding GTM, HCI, design)
- Cynthia Wang, https://www.cynthwang.com/projects/veros (CS and economics, product engineering)

Mockup: `mocks/fde-redesign-v1/index.html` (homepage plus one case study, one file)

---

## 1. What I read

| Site | Pages read | Notes |
|---|---|---|
| jasminegu.com | `/`, `/work/autodesk`, `/work/tesla`, `/about`, `/play`, `/ask`, `/public/resume.pdf`, `/robots.txt`, `/sitemap.xml` | All load. `/ask` redirects to `/`. `/about` serves the Play page (title "Play · Jasmine Gu"). `robots.txt` and `sitemap.xml` return the 404 page. |
| jerryddi.com | `/`, `/about`, `/play`, `/work/exa`, `/work/warp`, `/work/magic-extractor`, `/work/accordance`, `/work/today-around-the-world`, robots, sitemap | All load. |
| iamminhdo.com | `/`, `/work`, `/about`, `/projects`, `/contact`, `/school`, `/39club`, robots, sitemap | All load. It is a single-page app: every URL returns the same 6 KB shell, and `sitemap.xml` returns that shell instead of a sitemap. |
| cynthwang.com | `/projects/veros` (the case study opens as a modal over `/projects`), robots, sitemap | Loads. `robots.txt` and `sitemap.xml` both redirect to `/projects` with `noindex`. |

Screenshots (desktop 1440×900, mobile 390×844, plus a long capture of Veros) are in the session scratchpad. One caveat: headless Chrome would not render narrower than about 500 px, so the 390 px screenshots of several sites are cut off on the right. I didn't count that as a real mobile bug on any site.

### What crawlers see without JavaScript

| Page | Words in raw HTML | Words after JavaScript |
|---|---|---|
| jasminegu.com `/` | **2** | 606 |
| jasminegu.com `/work/autodesk` | 3,525 | 3,805 |
| jasminegu.com `/work/tesla` | 1,422 | 1,702 |
| jerryddi.com `/` | 125 | 820 |
| jerryddi.com `/work/exa` | 1,079 | 1,079 |
| iamminhdo.com (any page) | 28 | 37 to 223 |
| cynthwang.com `/projects/veros` | 153 | 828 |

Your live homepage is a static shell that pulls its copy from `content/home-*.md` with `/mocks/home-shared/load.js` after the page loads. Google renders JavaScript eventually, but GPTBot, ClaudeBot, PerplexityBot and most link-preview bots do not. To them, your homepage has a title and two words. Your case studies are the opposite: long, real HTML text, which is the best SEO and AEO asset you have.

The local redesign (`app/(site)`) renders the homepage text on the server, which fixes this, but its title went back to "Jasmine's Portfolio".

---

## 2. What makes the references work

### Messaging

| | Jerry Di | Minh N. Do | Cynthia Wang (Veros) |
|---|---|---|---|
| First line | One sentence of role: designer and product tinkerer across design, engineering and product. Fairly generic, but it is the first thing on the page and it is text. | Name in huge type, then one line: what he does and where. Five words of identity, no adjectives. | The product in one sentence ("AI-native software for trust companies"), then a market-size fact. |
| Problem and audience | Each case study names the user ("most enterprise users are not technical") before any solution. | Work page is the role and five bullets about who he served: pilot customers, the user base, engineering. | Names the customer (trust officers), the old tools (spreadsheets, email, paper) and one measured pain (a routine task: seven clicks, about 12 minutes). |
| Case study structure | Sidebar of Role, Timeline, Team, Software, then Overview → Problem → Research → Explorations → Solution → QoL → Outcomes. | No case studies. Role card: dates, company, title, 5 bullets, outbound links, a photo. | Product → how they found the problem (150+ interviews in 10 weeks) → "My responsibilities" → paired screenshots → key decisions as claim headings → deck → demo day. |
| Tone | Casual, first person, plain. | Short, punchy, verb-first bullets. | Warm and precise, one exclamation mark, explains domain terms like "fiduciary" and "tickler". |
| Proof | Named companies (Exa, Warp), a user interview with a named company's GTM team, real code and commits shown in the Warp visual. | Numbers in bullets (20+ pilot customers, half the user base), links to the company's YC page, a photo at the office. | Interview count, dollar figure, click count, named program (Lean LaunchPad), demo day. |

Patterns worth borrowing (structure only):
1. **State the customer before the solution.** All three references do this. Your Autodesk study does too, but only after a clever title.
2. **One concrete, countable pain.** Cynthia's "seven clicks, 12 minutes" is the most memorable line across all three sites. You have the same kind of detail (the analyst with 20 projects and hundreds of saved queries; people using Chrome workarounds for screen space) but it is buried mid-page.
3. **Separate "my part" from "the team's part" out loud.** Cynthia has a "My responsibilities" line; you have a strong version of this near the end of Autodesk ("I also want to distinguish between the work I owned..."). Move it up.
4. **Claim headings.** Cynthia's decision headings ("AI should surface evidence") are full sentences you could quote. Your Autodesk headings are close ("The problem wasn't feature parity").
5. **Show the real artifact.** Jerry's Warp page shows commits and code; Cynthia shows the two sides of a workflow side by side. Both read as "this person shipped it".

### Design

| | Jerry Di | Minh N. Do | Cynthia Wang |
|---|---|---|---|
| Layout | Fixed left column (one-line bio, nav, links), big two-column image grid. Lots of white. | Giant name left, photo right. Inner pages as a macOS window with tabs and breadcrumbs. | Illustrated header, bio left and "Most recently" list right, 3-column project grid, case study in a modal with a side panel for features and stack. |
| Type | Helvetica Neue and TWK Lausanne, small sizes, one weight contrast. | Big neo-grotesk for the name, regular sans for text. | Soft geometric sans, light greys. |
| Colour | Near-white with full-colour project images doing all the colour work. | Grey-white, black type, one blue bullet colour, B&W photo. | Warm paper, watercolour illustration, muted ink. |
| Interactions | Animated tile mosaic on Exa, an interactive mock agent UI on Warp. | Treasure chest "Open me" easter egg, window chrome. | Live clock, map of National Parks, prev/next arrows between case studies. |
| Mobile | Grid collapses to one column, bio stays on top. | Name, line, photo stack cleanly. | Not tested past the modal. |

### Visual story (first five seconds → "I want to talk to them")

- **Jerry:** "designer who also codes" + five big product images with company names. You take away *who he has worked with* before reading a word. Contact (email) is always in the sidebar.
- **Minh:** a face and a name, then one line. Personality first, proof one click away. The contact page is two lines.
- **Cynthia:** a person who studies CS and economics, the companies she has worked at with years (Jane Street, Stanford GSB, Nethermind, Magic Eden), then projects. The case study moves from problem → customer research → product → decisions → public proof (deck, demo day).

The common move: **companies and outcomes are visible in the first screen**, and each case study opens with the customer's problem in plain words.

---

## 3. SEO and AEO audit of jasminegu.com

| Check | Status | Detail |
|---|---|---|
| Title tags | Weak | `/` is just "Jasmine Gu". `/about` says "Play · Jasmine Gu". Case studies are "Autodesk · Jasmine Gu" and "Tesla · Jasmine Gu": no role, no topic. Local redesign regressed to "Jasmine's Portfolio". |
| Meta descriptions | Mixed | The homepage says "Product engineer. Most recently at Autodesk, working on agentic workflows..." It's a good sentence, but it doesn't mention FDE or customer-facing work. `/about` and `/play` reuse the homepage description. The case study descriptions are good. |
| One H1 per page | Pass | Every page has one H1. The Autodesk H1 ("The Problem Underneath the Problem") and Tesla H1 ("Building Reusable Factory Software") don't name the company or problem. |
| H2/H3 structure | Good on case studies | Autodesk uses numbered H2s with H3s under them. The homepage H2s are `~/experience`, "What I'm currently working on", "A few highlights": fine for people, but none matches a search. |
| Name, role, specialty near top in text | Partly | Name yes. The role is never stated: the intro says "final year studying Computer Science and Business" and "building software". "Engineer", "forward deployed" and "solutions engineer" don't appear on the homepage. |
| Structured data | Missing | No JSON-LD anywhere. No Person, ProfilePage or Article/CreativeWork. |
| Image alt text | Weak | `/play`: 32 of 36 images have `alt=""`. Case study visuals are mostly video or background images with no text alternative. |
| Descriptive URLs | OK | `/work/autodesk` and `/work/tesla` are clean but generic. Autodesk will have two case studies (PM and SWE), so add the topic. |
| Internal links between case studies | Missing | Neither case study links to the other. |
| Page speed | Not measured | I didn't run Lighthouse. Signals: Autodesk loads 17 scripts and 10 stylesheets; the homepage autoplays 3 videos. Pages are served from Vercel's cache (HIT). Run PageSpeed Insights on `/` and `/work/autodesk` before and after the changes. |
| Mobile | OK | Homepage text stacks cleanly. (Screenshot caveat above.) |
| Sitemap | Missing | `/sitemap.xml` is a 404. |
| Canonical tags | Missing | None. `jasminegu.com` redirects to `www.`; add canonicals so the two never split. |
| Open Graph / Twitter tags | Missing | A link on LinkedIn or iMessage shows no image or description. |
| robots.txt | Missing | A 404 means everything is allowed, including AI crawlers, but there's no sitemap pointer. Nothing is blocked today. |
| Content in real HTML | **Fails on homepage** | See section 1: 2 words without JavaScript. The ASCII-art background (`░▒▓█` rows) is in the DOM as text, so it is the first "content" a text crawler reads on every page. Mark it `aria-hidden="true"` and draw it in CSS or canvas. |
| Name, title and one-liner consistent across profiles | Inconsistent | Site: "Product engineer" (meta), "Platform PM Intern" and "Full-Stack SWE Intern" (list). Resume: "3x Big Tech, 1x Startup 0→1, Full-Stack, Frontend". The site lists "Stealth startup" where the resume says LaurelSpace. The Autodesk PM card says "May 2026 to present", but the internship ended in August. I couldn't read your LinkedIn headline or GitHub bio (LinkedIn needs a login). Make all four say the same one line. |
| Broken links | 1 | The footer "X" link is `href="#"`. |

---

## 4. Side-by-side

| Point | Jasmine (live) | Best reference | What's working | What's weaker, and why | What's missing |
|---|---|---|---|---|---|
| First line | "Hi! I'm Jasmine. Nice to meet you." | Jerry and Minh: role or place in one line | Warm, sounds like you | A greeting carries no information for a recruiter or an AI. Role comes 3 sentences later, and only as "studying". | A one-sentence statement of what you do and for whom |
| Problem and audience | Excellent inside Autodesk | Cynthia | Your Autodesk discovery section is the most rigorous writing of the four sites | The customer and deadline only appear in paragraph 1 of Overview, under a title that hides them | A 3-line summary at the top (problem, what you built, result) |
| Case study structure | Role/Timeline/Scope/Goal panel + 9 sections | Jerry, Cynthia | Matches Jerry's structure and is deeper | 3,800 words with no "short version" | A TL;DR, "My part" line, links to the next case study |
| Tone | Personal, honest, specific | All | "The migration was mandatory. Adoption wasn't." is your best line on the site | The homepage leans on "tech nerd", "saying yes to things" | Same voice, more facts up top |
| Proof | Company names, a few metrics deep in case studies | Minh (numbers in bullets), Cynthia (interviews, clicks) | Real metrics exist: 4.6M+ users, ~40% time-to-insight, 30% reliability, 20+ LLM/MCP workflow evals | None of these appear on the homepage | A proof row on the homepage; an outcome for the Autodesk migration |
| Layout and hierarchy | Terminal windows on a pixel-blue field | Jerry (white space) | Distinctive, memorable, on-brand for an engineer | The decorative frame competes with the text; monospace body text is slower to read in long case studies | More white space around case study body text |
| Typography | Pixel display (Silkscreen-like) + monospace body | Jerry | The pixel name is a good signature | Pixel H1s in case studies are hard to read at length; monospace body at 13 px is small | A serif for headings and a sans for body text (the direction your local redesign already takes) |
| Colour | Royal blue + paper grey | Minh (one colour) | One strong brand colour | Fine as is | — |
| Interactions | Hover rows, typing name, rec pinboard, laptop in the local redesign | Jerry (interactive Warp UI) | Playful and personal | Playful bits sit in front of the proof | An interaction that *shows your work* (for example a before/after slider of the ADP Studio workspace) |
| Mobile | Stacks cleanly | All similar | — | — | — |
| Five-second takeaway | "Student, nice person, some internships" | Jerry: "worked with Exa and Warp" | Companies are listed | Tesla, Autodesk and Intuit are below the fold and in small text | Role + companies + one result above the fold |
| Path to contact | Footer links only | Jerry (email always visible) | Resume is one click | No email anywhere; no "what I'm looking for" call to action | A contact section with email, roles wanted, cities |
| Title tags, OG, JSON-LD, sitemap | Missing | Jerry has titles, OG, canonical, sitemap; Minh has Person JSON-LD; Cynthia has OG | — | — | All of it (section 9) |

Where you already beat the references: real HTML case studies with real depth (Minh and Cynthia have almost none), honest attribution of team work, and a technical range none of them have (Java/C++ microservices to React to PM to ServiceNow).

---

## 5. Translating the patterns to FDE work

An FDE hiring manager is asking three things: *Can she sit with a customer and find the real problem? Can she ship code in a system she didn't design? Can she tie it to a business result?* Your experience answers all three; the site just doesn't put them in that order.

| Reference pattern | FDE version for you |
|---|---|
| Jerry's wireframes and explorations | An **architecture diagram** of ADP Studio: Querybook core, Data Portal, metadata services, the LLM assistant, and who owned each piece. Your insight was that AI quality was a metadata problem; a diagram makes that obvious in one glance. |
| Cynthia's paired screenshots (client side, officer side) | **Before/after of the analyst workflow**: PopSQL with folders and multiple tabs vs. ADP Studio at the start of the summer vs. after your redesign. |
| Cynthia's "150+ interviews in 10 weeks" | **A deployment timeline**: May (joined, ~30 active users) → user interviews → roadmap reset → prototypes → AI benchmark → Sept 1 PopSQL shutdown → [metric: active users after migration]. |
| Minh's role bullets with numbers | **Proof row**: 4.6M+ users on the Fusion library platform you built features for; ~40% faster time-to-insight for Tesla operations teams; 30% better cross-service reliability at Autodesk. |
| Jerry's Warp code UI | A **short demo clip** (20 to 40 s) of a Tesla-style workflow or the ADP Studio prototype, or a code excerpt of your Pact contract tests. |
| Polished mockups | A **chart of the result**: active ADP Studio users per week across the summer, or LLM/MCP eval pass rate by workflow type. |
| Design story | **Deployment story**: customer, constraint, what I built, how it got adopted, what I handed off. |

Your strongest FDE stories, in order:
1. **Autodesk ADP Studio (PM, summer 2026).** Internal customers, a hard deadline, no designer, an engineering team in another time zone, a manager on sabbatical, AI evaluation, handoff docs. This is a forward deployed engagement in everything but name.
2. **Tesla factory software (SWE, summer 2025).** Operators, ML engineers and technicians in four factories; live data; protected footage; reusable components.
3. **Autodesk Fusion library platform (SWE, Jan to May 2026).** Java/C++ microservices, Pact contract testing across teams in three regions, DynamoDB and Redis. Not yet a case study. Write one.
4. **OMERS ServiceNow (solutions engineer, 2023).** Requirements and UAT with non-technical users, 8+ solutions shipped. The only role with "solutions engineer" in the title. A short case study or an expanded card.

---

## 6. Copy rewrites

### Homepage: opening

**Current**
> Hi! I'm Jasmine. Nice to meet you.
> I'm in my final year studying Computer Science and Business at Western / Ivey. I'm a bit of a tech nerd, but I also love meeting people, travelling, trying new restaurants, and generally saying yes to things.

**Rewrite**
> Jasmine Gu is a full-stack engineer who builds software next to the people who use it, from factory operators at Tesla to data analysts at Autodesk.
>
> Hi, I'm Jasmine. I write the code, and I also like being in the room when someone tries it for the first time. I'm finishing a dual degree in Computer Science and Business at Western University and Ivey, and I'm looking for a forward deployed engineer role in New York or the Bay Area.

*What changed:* The first sentence now names you, your role, your method and two named customers, in a form an AI answer can lift as is. Your greeting stays, one line lower.

### Homepage: experience summary

**Current**
> I've spent the last few years building software across startups and big tech, most recently at Tesla and Intuit. More recently, I ventured into product at Autodesk. I love being close to the technology, the people using it, and the problems worth solving.

**Rewrite**
> I've built software at Autodesk, Tesla, Intuit and an early-stage startup. At Autodesk I shipped features in Java, C++ and React for a platform with more than 4.6 million users, then spent a summer as the only product manager on an internal SQL editor that around 360 analysts had to move to by September 1. At Tesla I built tools that operators in four factories used to review ML results from factory cameras.

*What changed:* "Startups and big tech" becomes named companies, a user count and a deadline. "Ventured into product" becomes a concrete job with a customer and a deadline, which is the FDE pitch.

### Homepage: new section, "What I do as a forward deployed engineer"

There is no current text. Heading phrased the way people search; since you haven't held the title, the copy describes the work, not a past title.

> **What I do as an engineer close to the customer**
>
> **I find the problem under the request.** At Autodesk, the ask was feature parity with PopSQL. After interviewing analysts, I found the real gap was how they worked: dozens of saved queries, many tabs, results they kept comparing.
>
> **I ship inside systems I didn't design.** ADP Studio ran on Querybook, an open-source editor from Pinterest. The Fusion library platform spans several microservices and teams on three continents. I work within those constraints instead of asking for a rewrite.
>
> **I tie the work to a number someone cares about.** A migration deadline. Time-to-insight for factory teams. Admin hours for childcare providers.

*What changed:* New. Each paragraph answers one of the three FDE questions with your own example.

### Homepage: "What I'm currently working on" and highlights

**Current**
> Lead Dev/PM for Hack Western 13 · Planning my exchange to Hong Kong · Previously VP of the Ivey Product Society Fellowship for 2 years · Engineered 0→1 at a pre-seed startup · Built an agent to automate my own job applications

**Rewrite** (heading: "Outside work")
> I'm lead developer and PM for Hack Western 13, I ran the Ivey Product Society Fellowship as VP for two years, and I built an agent that fills out my own job applications. I'm heading to Hong Kong on exchange this winter. Send me a recommendation.

*What changed:* Same facts, one paragraph, lower on the page. The agent project moves next to your work as a side project worth a short write-up.

### Experience list

**Current:** "2023 Stealth startup Full-Stack SWE Intern" and "2026 Autodesk Platform PM Intern", with the Autodesk card reading "May 2026 to present"

**Rewrite:** Use the same names as your resume ("LaurelSpace" if you can name it, or "Early-stage startup (pre-seed)" on both), and "Autodesk · Technical Platform PM Intern · May to Aug 2026".

*What changed:* The site and resume now match, and the stale "to present" is gone.

### Autodesk case study: title and opening

**Current**
> H1: The Problem Underneath the Problem
> Building an internal data product at Autodesk: from a SQL editor migration to an agentic data workspace.

**Rewrite**
> H1: Getting 360 analysts to use a new SQL editor at Autodesk
>
> **Summary.** Autodesk's data teams had to leave PopSQL by September 1, 2026. About 360 analysts were moving to ADP Studio, but only around 30 used it. I was the only PM, with no designer and an engineering team in India. I interviewed analysts, found that adoption was about workflow and not feature parity, reset the roadmap, redesigned 7+ workflows with 12+ prototypes, and built an evaluation framework for 20+ LLM and MCP workflows. Result: [metric: active ADP Studio users on September 1].
>
> "The problem underneath the problem" becomes the H2 for section 02.

*What changed:* The title names the company, the customer count and the job. The summary can be quoted on its own. Your original line moves down, where it still lands.

### Autodesk case study: "my part"

**Current** (in section 08, near the end)
> I also want to distinguish between the work I owned and the work delivered by the broader team.

**Rewrite** (moved into the side panel at the top)
> **My part:** user research, roadmap, workflow redesign, prototypes, AI benchmark, handoff docs. **The team's part:** engineering built and runs the product; Security and Legal shaped governance; the metadata teams own classification and discovery.

*What changed:* Same honesty, now where a skimming reader sees it.

### Tesla case study: title and opening

**Current**
> H1: Building Reusable Factory Software

**Rewrite**
> H1: Factory software for Tesla's ML camera inspections
>
> **Summary.** Operators, ML engineers and technicians in Tesla's Shanghai, Fremont, Austin and Berlin factories used one web app to label data, investigate anomalies and watch live lines. I built React and TypeScript features, video tooling with lazy loading and custom bounding boxes, and design-system components. Time-to-insight for operations teams improved about 40% and page load time about 20%.

*What changed:* The company, the users and the result appear before the first scroll.

### FAQ (new, homepage, facts you've provided only)

> **What roles are you looking for?** Forward deployed engineer, solutions engineer and customer engineer roles, and full-stack roles that work closely with customers. New York or the Bay Area.
>
> **Where are you based?** Toronto, and open to moving to New York or the Bay Area.
>
> **When can you start?** [start date]. I graduate in December 2027.
>
> **Are you authorized to work in the US?** [work authorization]
>
> **What do you build with?** Java, C++, TypeScript, React, Python, Django and PostgreSQL, with DynamoDB and Redis for data, Pact for contract testing, and ServiceNow for enterprise workflows.
>
> **Have you worked directly with customers?** Yes. At OMERS I ran requirements and user acceptance testing with non-technical staff. At Autodesk I interviewed the analysts migrating to ADP Studio. At Tesla I built for operators, ML engineers and technicians.
>
> **Have you worked with LLMs?** At Autodesk I built an evaluation framework for 20+ representative LLM and MCP workflows in a governed data environment. On my own, I built an agent that automates my job applications.

### Search terms worked in

forward deployed engineer (heading and FAQ), solutions engineer (FAQ, OMERS), customer engineer (FAQ), full-stack engineer (first sentence), React, TypeScript, Java, C++, PostgreSQL, DynamoDB, Redis, LLM, MCP, enterprise AI (Autodesk), Toronto, New York, Bay Area. Each appears once or twice where it is true.

---

## 7. Target searches and AI prompts

| Query or prompt | Page that should answer |
|---|---|
| "Jasmine Gu" / "Jasmine Gu engineer" | Homepage (title, H1, first sentence, Person schema) |
| "Jasmine Gu Autodesk" / "Jasmine Gu Tesla" | Each case study (title tags name the company) |
| "Who is Jasmine Gu?" (ChatGPT, Claude, Perplexity) | Homepage first sentence + FAQ |
| "forward deployed engineer new grad Toronto" | Homepage, FDE section and FAQ |
| "forward deployed engineer candidate New York" / "... Bay Area" | Homepage FAQ ("What roles are you looking for?") |
| "solutions engineer portfolio ServiceNow" | OMERS case study (to write) |
| "SQL editor migration case study" / "PopSQL migration" / "Querybook" | Autodesk case study |
| "evaluating LLM and MCP workflows enterprise data" | Autodesk case study, AI benchmark section |
| "enterprise AI metadata problem" | Autodesk case study, takeaways |
| "React video bounding box ML inspection UI" | Tesla case study |
| "Pact contract testing microservices case study" | Fusion library case study (to write) |
| "Western Ivey computer science business engineer" | About page |

---

## 8. Design recommendations

### Homepage order

1. **Header:** name wordmark (your cursive signature), nav: Work, About, Resume, Contact.
2. **Hero:** the one-sentence statement (H1 is your name, the sentence directly under it), the greeting paragraph, two buttons (Email me, Resume), and a small status line: "Looking for FDE roles · New York or Bay Area · [start date]".
3. **Proof row:** three numbers with a one-line source each.
4. **Deployment stories:** 2 large cards (Autodesk ADP Studio, Tesla), 2 smaller (Fusion platform, OMERS), each with a 2-line summary and a thumbnail.
5. **What I do as an engineer close to the customer:** the three paragraphs.
6. **Experience:** a compact table.
7. **Tools:** one line of tags.
8. **FAQ.**
9. **Outside work.**
10. **Contact.**

### Case study template

1. Breadcrumb (Work / Autodesk)
2. H1 that names the company and the job
3. Summary box: Problem / What I built / Result (3 short lines)
4. Side panel: Role, Timeline, Customer, Team, Stack, My part, Team's part
5. Hero visual: before/after or the real product
6. Sections: The customer and the deadline → What I found → Constraints → What I built → How it got adopted → What I handed off → What I'd do differently
7. Related deployment story + contact

### Type, colour, spacing

These build on the direction already in your local redesign (`app/(site)`) and `notes/intent.md` (warm and editorial, never neon or cyber-AI): the cursive name you chose, a serif for headings, Inter for reading, the peach theme, and dark mode by default.

| Token | Value |
|---|---|
| Name wordmark | Mrs Saint Delafield 400, used only for the name. The H1 stays real text, so search engines read it. |
| Headings | Libre Baskerville 400, letter-spacing -0.01em |
| Body | Inter 400 / 500, 17 px, line-height 1.6, max 68 characters a line |
| Small labels | Inter 500, 13 px, sentence case (dates, stack tags). No monospace eyebrows. |
| Type scale | 13 / 15 / 17 / 21 / 28 / 40 / 56 px |
| Background | dark `#1c2331` (default), light `#fbeee6` |
| Raised surface (cards, side panel) | dark `#232a38`, light `#fff6f0` |
| Ink (headings) | dark `#e7e3d9`, light `#3b2d2a` |
| Body text | dark `#c3c6cc`, light `#6b5d59` |
| Accent (markers, underlines, focus ring, one button) | dark `#e9a48f`, light `#d98068`. In light mode use it only for shapes and underlines, not small text: it is about 2.6:1 on `#fbeee6`. |
| Lines | dark `rgba(231,227,217,.12)`, light `rgba(59,45,42,.12)` |
| Spacing | 4 / 8 / 12 / 16 / 24 / 32 / 48 / 72 / 112 px; section padding 72 px desktop, 48 px mobile |
| Content width | 1120 px max, 24 px gutters |

These are the same values your redesign uses, so the mockup and the real site match. The change is in how they're applied: serif headings and Inter body for long reading, and the cursive only on your name.

### Visuals each case study needs

**Autodesk ADP Studio**
1. *Before/after workspace* (1600×1000 PNG, two panes): left, ADP Studio in May (cramped editor, one tab); right, your redesigned workspace (folders, saved queries, results panel). Label the three changes in place.
2. *Deployment timeline* (1600×500): May start (~30 active users), interview weeks, roadmap reset, prototype rounds, AI benchmark, Spec Mode, Sept 1 PopSQL shutdown, [metric: active users at end]. A horizontal line with dated dots.
3. *Architecture diagram* (1600×900): Querybook core → ADP Studio UI → Data Portal → metadata and classification services → LLM assistant / MCP tools → governance (Security, Legal). Colour the boxes by owner (your team, infra, metadata, security). Mark where table descriptions were missing.
4. *Eval chart* (1200×700): pass rate by workflow type across the 20+ LLM/MCP workflows, if you can share it; otherwise a table of workflow categories.
5. *Demo clip* (20 to 40 s MP4, muted, captions): a prototype walk-through of Spec Mode.

**Tesla**
1. *Workflow diagram:* camera → inference → your UI (label, investigate, monitor) → operator action.
2. *Sanitised screenshot* or a rebuilt mock of the video review screen with bounding boxes (no real factory footage).
3. *Before/after numbers:* page load and time-to-insight as two simple bars.

**Fusion library platform** (new)
1. *Contract-testing diagram:* consumer and provider services, Pact broker, CI gate, the 6 teams.
2. *Caching flow:* request → Redis → DynamoDB, with the invalidation path.

**OMERS** (new)
1. *Process before/after:* the intake flow as swimlanes before and after the ServiceNow build.

### Interactions

- **Add:** a before/after slider on the Autodesk hero; sticky section nav on case studies (you have this already); "Copy email" button.
- **Keep:** the typing name and the hover rows on experience. They are quick and they're you.
- **Remove or demote:** autoplaying videos on the homepage (lazy-load them, play on hover); the ASCII background as DOM text (make it decorative CSS); the rec pinboard moves to `/play`.

---

## 9. Paste-ready technical SEO

### Title tags and meta descriptions

| Page | Title | Description |
|---|---|---|
| `/` | Jasmine Gu, full-stack engineer for forward deployed roles | Jasmine Gu builds software next to the people who use it, at Autodesk, Tesla and Intuit. Looking for forward deployed engineer roles in New York or the Bay Area. |
| `/work/autodesk-adp-studio` | Autodesk SQL editor migration case study, Jasmine Gu | How I helped about 360 Autodesk analysts move from PopSQL to ADP Studio: user research, roadmap, workflow redesign and an LLM and MCP evaluation framework. |
| `/work/tesla-factory-ml-tools` | Tesla factory ML inspection tools case study, Jasmine Gu | React and TypeScript tools used in four Tesla factories to review ML camera results. About 40% faster time-to-insight and 20% faster page loads. |
| `/work/autodesk-fusion-platform` | Autodesk Fusion platform engineering case study, Jasmine Gu | Java, C++ and React features for a platform with 4.6M+ users, plus contract testing that improved cross-service reliability by 30%. |
| `/about` | About Jasmine Gu, engineer from Western and Ivey | Computer Science and Business at Western University and Ivey. Engineer at Autodesk, Tesla and Intuit, hackathon organizer, Catan player. |
| `/play` | Side projects and small tools by Jasmine Gu | Tools I built to fix everyday annoyances, setups, reading list and other things I make outside work. |

Keep 301 redirects from `/work/autodesk` and `/work/tesla` to the new URLs.

### Open Graph and Twitter tags (homepage)

```html
<link rel="canonical" href="https://www.jasminegu.com/">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Jasmine Gu">
<meta property="og:title" content="Jasmine Gu, full-stack engineer for forward deployed roles">
<meta property="og:description" content="I build software next to the people who use it, at Autodesk, Tesla and Intuit. Looking for forward deployed engineer roles in New York or the Bay Area.">
<meta property="og:url" content="https://www.jasminegu.com/">
<meta property="og:image" content="https://www.jasminegu.com/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Jasmine Gu, full-stack engineer. Autodesk, Tesla, Intuit.">
<meta property="profile:first_name" content="Jasmine">
<meta property="profile:last_name" content="Gu">
<meta name="twitter:card" content="summary_large_image">
```

In Next.js (`app/(site)/layout.tsx`), the same as a `metadata` export:

```ts
export const metadata: Metadata = {
  metadataBase: new URL('https://www.jasminegu.com'),
  title: { default: 'Jasmine Gu, full-stack engineer for forward deployed roles', template: '%s, Jasmine Gu' },
  description: 'Jasmine Gu builds software next to the people who use it, at Autodesk, Tesla and Intuit. Looking for forward deployed engineer roles in New York or the Bay Area.',
  alternates: { canonical: '/' },
  openGraph: { type: 'profile', siteName: 'Jasmine Gu', url: '/', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Jasmine Gu, full-stack engineer. Autodesk, Tesla, Intuit.' }] },
  twitter: { card: 'summary_large_image' },
}
```

### Person + ProfilePage JSON-LD (homepage)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": "https://www.jasminegu.com/#profile",
  "url": "https://www.jasminegu.com/",
  "name": "Jasmine Gu",
  "dateModified": "2026-12-13",
  "mainEntity": {
    "@type": "Person",
    "@id": "https://www.jasminegu.com/#person",
    "name": "Jasmine Gu",
    "jobTitle": "Full-stack engineer",
    "description": "Full-stack engineer who builds software next to the people who use it. Looking for forward deployed engineer roles.",
    "url": "https://www.jasminegu.com/",
    "image": "https://www.jasminegu.com/og.png",
    "homeLocation": { "@type": "Place", "name": "Toronto, Ontario, Canada" },
    "alumniOf": [
      { "@type": "CollegeOrUniversity", "name": "Western University" },
      { "@type": "CollegeOrUniversity", "name": "Ivey Business School" }
    ],
    "knowsAbout": ["Forward deployed engineering", "Full-stack development", "React", "TypeScript", "Java", "C++", "PostgreSQL", "DynamoDB", "Redis", "Contract testing", "LLM evaluation", "Model Context Protocol"],
    "seeks": { "@type": "Demand", "name": "Forward deployed engineer role in New York or the San Francisco Bay Area" },
    "sameAs": [
      "https://www.linkedin.com/in/jasmine-gu-b2aa65201",
      "https://github.com/JasmineGu2",
      "[X profile URL]"
    ]
  }
}
</script>
```

Remove the X line if you don't want it listed. The LinkedIn and GitHub URLs come from your current footer.

### CreativeWork template (each case study)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  "@id": "https://www.jasminegu.com/work/autodesk-adp-studio#work",
  "name": "Getting 360 analysts to use a new SQL editor at Autodesk",
  "headline": "Getting 360 analysts to use a new SQL editor at Autodesk",
  "abstract": "Autodesk's data teams had to leave PopSQL by September 1, 2026. As the only PM on ADP Studio, I found adoption was a workflow problem, reset the roadmap, redesigned 7+ workflows and built an evaluation framework for 20+ LLM and MCP workflows.",
  "url": "https://www.jasminegu.com/work/autodesk-adp-studio",
  "image": "https://www.jasminegu.com/work/autodesk-adp-studio/og.png",
  "dateCreated": "2026-08",
  "author": { "@id": "https://www.jasminegu.com/#person" },
  "creator": { "@id": "https://www.jasminegu.com/#person" },
  "about": ["SQL editor migration", "Enterprise AI", "User research", "LLM evaluation"],
  "keywords": "forward deployed engineering, product management, Querybook, PopSQL migration, MCP",
  "sourceOrganization": { "@type": "Organization", "name": "Autodesk" },
  "isPartOf": { "@id": "https://www.jasminegu.com/#profile" }
}
</script>
```

Swap `name`, `abstract`, `url`, `dateCreated`, `about` and `sourceOrganization` per case study.

### robots.txt

```
User-agent: *
Allow: /
Disallow: /api/
Disallow: /mocks/

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: https://www.jasminegu.com/sitemap.xml
```

(`/mocks/` is excluded so search engines don't index your design explorations. Delete that line if you want them found.)

In Next.js, put this in `app/robots.ts`:

```ts
import type { MetadataRoute } from 'next'
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/', '/mocks/'] },
      { userAgent: ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'], allow: '/' },
    ],
    sitemap: 'https://www.jasminegu.com/sitemap.xml',
  }
}
```

### Sitemap entries

```
https://www.jasminegu.com/                                 priority 1.0
https://www.jasminegu.com/work/autodesk-adp-studio         priority 0.9
https://www.jasminegu.com/work/tesla-factory-ml-tools      priority 0.9
https://www.jasminegu.com/work/autodesk-fusion-platform    priority 0.8  (once written)
https://www.jasminegu.com/work/omers-servicenow            priority 0.7  (once written)
https://www.jasminegu.com/about                            priority 0.6  (once /about is its own page)
https://www.jasminegu.com/play                             priority 0.4
https://www.jasminegu.com/resume.pdf                       priority 0.5
```

`app/sitemap.ts`:

```ts
import type { MetadataRoute } from 'next'
const base = 'https://www.jasminegu.com'
const pages: [string, number][] = [
  ['/', 1], ['/work/autodesk-adp-studio', 0.9], ['/work/tesla-factory-ml-tools', 0.9],
  ['/about', 0.6], ['/play', 0.4], ['/resume.pdf', 0.5],
]
export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(([p, priority]) => ({ url: base + p, lastModified: new Date(), priority }))
}
```

---

## 10. Mockup

`mocks/fde-redesign-v1/index.html` is one file holding the redesigned homepage and the Autodesk case study (switch with the nav or `#autodesk`). It uses the copy above, the meta tags and JSON-LD from section 9, semantic `header` / `main` / `section` / `article`, and labelled placeholder boxes for every visual in section 8. It has no framework and no images, loads only Google Fonts, opens in dark mode with a light-mode toggle, and stacks to one column under 760 px.

---

## Placeholders to fill

| Placeholder | Where |
|---|---|
| [metric: active ADP Studio users on September 1] | Autodesk summary, timeline, homepage card |
| [metric: share of the ~360 analysts active weekly after migration] | Autodesk results section |
| [start date] | Hero status line, FAQ |
| [work authorization] | FAQ |
| [your email] | Contact section, buttons |
| [X profile URL] | Person `sameAs`, footer (it is currently `href="#"`) |
| [og.png: 1200×630 share image] | OG tags |
| [LinkedIn headline], [GitHub bio] | Make them match the one-liner; I couldn't read them |
| Startup name: "LaurelSpace" vs "Stealth startup" | Experience list. Pick one for both site and resume. |
| All visuals listed in section 8 | Case studies |

---

## The three biggest changes, ranked

1. **Search: put your homepage in the HTML.** Today, AI crawlers and link previews see two words. Render the copy on the server (your local `app/(site)` redesign already does), and in the same pass add the title, description, canonical, OG tags, Person/ProfilePage JSON-LD, `robots.ts` and `sitemap.ts` from section 9. Nothing else matters for search until this ships.
2. **Copy: open with one quotable sentence and the proof.** Replace "Hi! I'm Jasmine. Nice to meet you." as the first line with "Jasmine Gu is a full-stack engineer who builds software next to the people who use it, from factory operators at Tesla to data analysts at Autodesk." Follow it with the three numbers. That covers the five-second test for a recruiter and the "who is Jasmine Gu" answer for an AI.
3. **Design: reframe Autodesk as a deployment story with a summary and three visuals.** Rename it, add the 3-line summary and "my part / team's part" panel at the top, and make the before/after workspace, the timeline and the architecture diagram. It is already the best FDE story on any of these four sites; right now it reads as a PM essay.
