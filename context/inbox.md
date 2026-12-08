# Inbox
Auto-captured prompts. /wrap sorts these into refs.md and links.md.

## 2026-09-30 03:23
<task-notification>
<task-id>a5d65c3f5bb435fe9</task-id>
<tool-use-id>toolu_01V1VMAoCY2SvcMzay6gDmfV</tool-use-id>
<output-file>C:\Users\JASMIN~1\AppData\Local\Temp\claude\C--Users-Jasmine-Gu-portfolio\45566874-35d8-4dfc-8098-78a4ff77cdba\tasks\a5d65c3f5bb435fe9.output</output-file>
<status>completed</status>
<summary>Agent "Centre case study layout as group" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>The section nav and the article now sit together as one group, centred on the page, on /work/autodesk and /work/tesla. The only edit is one new `.frame:has(.aside)` rule in `components/portfolio/case-study/case-study.module.css`, plus an updated header comment.

Measured in real Chrome (space left of the nav / right of the article):

| Width | Left | Right | Article width |
|---|---|---|---|
| 1280 | 72 | 72 | 864 |
| 1440 | 152 | 152 | 864 |
| 1920 | 392 | 392 | 864 |

- **Alignment:** "Back to home" and the title line up with the article's left edge.
- **Nav:** no labels are clipped, it stays pinned 96px from the top while scrolling, and jumping to a section highlights that section.
- **Other pages:** /work/intuit is still centred (288/288 at 1440), and phones at 390 have no sideways scroll.
- **Checks:** no console errors, tsc clean.

Screenshots: `mocks/_shots/case-grouped-center-{autodesk,tesla}-1440-2026-09-30.png`.</result>
<usage><subagent_tokens>63459</subagent_tokens><tool_uses>12</tool_uses><duration_ms>165094</duration_ms></usage>
</task-notification>

## 2026-09-30 03:23
can you have this 

<pasted_content id="aa3c">
2026
Notion
Design Engineering Intern

2025
Bloomberg
Software Engineering Intern

2025
1Password
Product Design Intern

2024
Royal Bank of Canada
Software Engineering Intern

2023
Onova
Product Design + Engineering Intern
</pasted_content id="aa3c">

  type of look and have that as part of my heros in stead of current 5year of CS honors and buisness es]  tyes]  type of look and have that as part of my heros in stead of current
  5year of CS honors and buisness  dpe of look and have that [Image #13]  But wiht my experiences, and add this to the hoer, instead of writing everything. Just say currently studying CS x BUsiness Dual Honorsas part of my heros in stead of current
  5year of CS honors and buisness.es]  type of look and have that

## 2026-09-30 03:27
<task-notification>
<task-id>a491905c97de78b98</task-id>
<tool-use-id>toolu_01Q3p8mNYkBZuUkbChfuciRp</tool-use-id>
<output-file>C:\Users\JASMIN~1\AppData\Local\Temp\claude\C--Users-Jasmine-Gu-portfolio\45566874-35d8-4dfc-8098-78a4ff77cdba\tasks\a491905c97de78b98.output</output-file>
<status>completed</status>
<summary>Agent "Hover screenshots on two receipt items" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>The job-bot and workspace screenshots now open from the receipt the same way the Claude one does, the free-time list is a note in the Gallery, and all three popovers checked out in real Chrome. tsc is clean and there were no console errors.

- **Screenshots:** both are under 100KB, and I viewed them: the Notion link is blurred and nothing else was private. A tall popover goes above its link when there's more room there, and shrinks to fit when neither side has room.
- **Receipt:** 7 entries, 838px tall next to the 831px pad column. I removed the two entries you named and changed the Short line.
- **Gallery:** the note stays pinned beside the polaroids on desktop and sits above them on phones. The `app/about/page.tsx` edit was outside my original file list. No gaps, overlap or sideways scroll at 1440 or 390.

Files are in `mocks/_shots/`:
- `receipt-hover-jobbot-2026-09-30.png`
- `receipt-hover-workspace-2026-09-30.png`
- `about-gallery-freetime-1440-2026-09-30.png`
- `about-gallery-freetime-390-2026-09-30.png`</result>
<usage><subagent_tokens>113314</subagent_tokens><tool_uses>59</tool_uses><duration_ms>487610</duration_ms></usage>
</task-notification>

## 2026-09-30 03:32
<task-notification>
<task-id>a231aab872ebee8bf</task-id>
<tool-use-id>toolu_01B4pFHkKBanAZJMpydVqMpK</tool-use-id>
<output-file>C:\Users\JASMIN~1\AppData\Local\Temp\claude\C--Users-Jasmine-Gu-portfolio\45566874-35d8-4dfc-8098-78a4ff77cdba\tasks\a231aab872ebee8bf.output</output-file>
<status>completed</status>
<summary>Agent "Hero: blueprint section, 2 bands" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>I replaced the 4-slab diagram with the two-band blueprint cross-section, removed the idle note, and swapped the long status line for the experience list. It checks out in Chrome and WebKit at 390, 1280, 1440 and 1920: labels are exact, hovering a band turns its callout orange and shows the right note, nothing overlaps the highlights card, no console errors, no sideways scroll, and every label is 11px or larger.

**Diagram:** the top band is "Product / Business" and the bottom is the cross-hatched foundation with C++, Java, Python and TypeScript/React. Its callout reads "SWE EXPERIENCE (FULL-STACK)" with "FRONTEND ↔ BACKEND" under it. The note only shows on hover and never covers the lit callout. The idle text is gone from the data. Its hand font is now preloaded, because on the first hover the note was being placed using the wrong font.

**Name card:** the status is "Currently studying CS × Business, dual honors", followed by year | company | role rows styled in the card's own fonts and colours. Each company links to /work/&lt;id&gt;. On phones the role drops under the company. The name card is now taller than the viewport at 1440.

**Decision for you:** Stealth's year is blank because the data only says "Pre-seed". What year should it show?

No build was run (the dev server was up) and nothing is committed. Files are in `C:\Users\Jasmine Gu\portfolio\`:
- `public\mocks\k2.js`, `k2-data.js`, `k2.css`, `k6.js`, `k6.css`
- `lib\portfolio\hero-copy.ts`
- screenshots: `mocks\_shots\hero-blueprint-section-*-2026-09-30.png` (idle, hover-swe, hover-product at 1440 and 390, each also `-webkit`) and `hero-exp-list-{1440,390,390-list}-2026-09-30.png`</result>
<usage><subagent_tokens>181688</subagent_tokens><tool_uses>44</tool_uses><duration_ms>1037053</duration_ms></usage>
</task-notification>

## 2026-09-30 03:52
<task-notification>
<task-id>a5932e66fe233e06b</task-id>
<tool-use-id>toolu_01NXaYjBXjizCZ8pqjUqsULU</tool-use-id>
<output-file>C:\Users\JASMIN~1\AppData\Local\Temp\claude\C--Users-Jasmine-Gu-portfolio\45566874-35d8-4dfc-8098-78a4ff77cdba\tasks\a5932e66fe233e06b.output</output-file>
<status>completed</status>
<summary>Agent "Case study write-ups from résumé" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>I wrote short résumé-based write-ups for the 5 roles, and all the checks passed. Each page has 4 sections (The role, What I built, Impact, Stack) and the same line nav as Autodesk/Tesla. The write-ups are in `lib/portfolio/case-studies/resume-articles.ts`, hooked up through `index.ts`. `k2-data.js` now lists the 5 ids and gives Stealth the year 2023.

**Checks:** In real Chrome, each page shows its sections and the nav line works when clicked. None of the 5 pages contains "laurel" or "coming soon". Hack Western and ivey-product still show coming soon because they aren't on the résumé. Their home tiles are now the only ones tagged "Coming soon". No console errors, and `tsc` is clean. Screenshots are in `mocks/_shots/`.

**Meta line fixed to match the résumé:**
- **Stealth:** "Product Manager and Engineer Intern · Pre-seed" is now "Full-Stack Engineer Intern · Sep to Dec 2023".
- **Intuit / OMERS:** "Summer" is now "May to Aug 2024" and "May to Aug 2023".
- **Metaverse:** "2022 to 2023" is now "Nov 2022 to May 2023".

**Still to fix, outside my allowed files:** the home experience list and the Stealth card still say "Product Manager and Engineer Intern".</result>
<usage><subagent_tokens>81226</subagent_tokens><tool_uses>21</tool_uses><duration_ms>174449</duration_ms></usage>
</task-notification>

## 2026-09-30 03:57
<task-notification>
<task-id>a912676e954f49147</task-id>
<tool-use-id>toolu_016KVM874XunjYNDbLVB6YaK</tool-use-id>
<output-file>C:\Users\JASMIN~1\AppData\Local\Temp\claude\C--Users-Jasmine-Gu-portfolio\45566874-35d8-4dfc-8098-78a4ff77cdba\tasks\a912676e954f49147.output</output-file>
<status>completed</status>
<summary>Agent "Hero list leader lines + square tab pills" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>I made both changes plus the coordinator's three follow-ups. Checked in real Chrome at 1280, 1440, 1920 and 390.

- **Experience card**: the list now sits in its own tilted, draggable card on the right, between the diagram and highlights. No cards overlap, the group stays centred, and phones stack name card → experience → diagram → highlights. Rows read company, role, dotted leader, year. A long role wraps and the year stays on its last line; a missing year gets no leader.
- **Pills**: 4px square pills. The active fill uses the darker orange `--orink` (5.7:1 contrast) because white on #ed3801 is only 4.1:1, which fails for 15px text. Blue focus ring. Click, Enter and Space all switch tabs. No console errors and no sideways scroll at any width.
- **Stealth**: now "Full-Stack Engineer Intern", and the tile reads "Sep to Dec 2023". `lib/portfolio/experience-cards-data.ts` still has the old role; I left it because it was outside my files.

Screenshots are in `mocks/_shots/`: hero-list-leader and tabs-square-pills, 1440 and 390, dated 2026-09-30.</result>
<usage><subagent_tokens>126467</subagent_tokens><tool_uses>47</tool_uses><duration_ms>449547</duration_ms></usage>
</task-notification>

## 2026-09-30 03:58
<task-notification>
<task-id>bsxfrbw4h</task-id>
<tool-use-id>toolu_01Tt766bSHUBLnKBN6CxqVeh</tool-use-id>
<output-file>C:\Users\JASMIN~1\AppData\Local\Temp\claude\C--Users-Jasmine-Gu-portfolio\45566874-35d8-4dfc-8098-78a4ff77cdba\tasks\bsxfrbw4h.output</output-file>
<status>completed</status>
<summary>Background command "Restart dev server in background" completed (exit code 0)</summary>
</task-notification>

## 2026-09-30 03:58
can you please add this to my about 

<pasted_content id="aa3c">
Welcome to my website! It's nice to meet you, I'm Jasmine.

I'm 21 and an ESTP (the "Entrepreneur"), if you believe in MBTI (haha). I like to say I live a double life: I'm a nerd, but I'm also very extroverted and always up for something new, like travel, concerts, or a cuisine I haven't tried yet.

What drives me is living life to the fullest. I spend 40+ hours a week working, so I want that work to spark my curiosity and have real impact.

I'm lucky that my best subject in high school was math, and that I had a weird obsession with Minesweeper and 1,000-piece puzzles (I finished 16 on my own during COVID), which was how I knew I was meant for engineering.

I love tech. I love knowing my work reaches so many people, and working on hard problems every day makes work feel like play.
</pasted_content id="aa3c">

  about me page hero should have this... My fav tools ive created nad my fav tools shoudl merge (Cut autotmate my life with NFC cips, cut notification and terminal setup for claude not my fav tools but instead (some fun tech setups i have)

## 2026-09-30 04:08
<task-notification>
<task-id>accdf76e73a11fc73</task-id>
<tool-use-id>toolu_01TzEegsMGF4QyQcMXaXmj1p</tool-use-id>
<output-file>C:\Users\JASMIN~1\AppData\Local\Temp\claude\C--Users-Jasmine-Gu-portfolio\45566874-35d8-4dfc-8098-78a4ff77cdba\tasks\accdf76e73a11fc73.output</output-file>
<status>completed</status>
<summary>Agent "About hero: intro + merged tech setups" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>The About top section now has your intro card, one merged setups list and the two polaroids. At 1440 the section is 1009px tall, up from 891 (+13%). At 390 it stacks intro, setups, polaroids, with no sideways scroll.

- **Intro:** matches your text exactly, read from new `content/about-intro.md`. Fraunces heading, 17px body on a white paper card, draggable.
- **Setups list:** I picked the legal pad, titled "Some fun tech setups I have". It shows the 9 entries in your order with no duplicates. The Telegram and Foqos entries are merged into Job scraping bot and NFC chip setup with Foqos, and the two cut entries are gone.
- **Checks:** in real Chrome, hover/tap cards and screenshot popovers open on top, and both cards drag. No console errors, tsc clean.

The receipt style isn't used anymore, so I removed it from `k6.css`.

Screenshots: `mocks/_shots/about-intro-setups-{1440,390}-2026-09-30.png`</result>
<usage><subagent_tokens>158754</subagent_tokens><tool_uses>49</tool_uses><duration_ms>546589</duration_ms></usage>
</task-notification>

## 2026-09-30 04:30
<task-notification>
<task-id>af638134d035cf46c</task-id>
<tool-use-id>toolu_01411xTpKkX5E8nGe424bQxc</tool-use-id>
<output-file>C:\Users\JASMIN~1\AppData\Local\Temp\claude\C--Users-Jasmine-Gu-portfolio\45566874-35d8-4dfc-8098-78a4ff77cdba\tasks\af638134d035cf46c.output</output-file>
<status>completed</status>
<summary>Agent "Home hero: overlapping collage layout" finished</summary>
<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>
<result>The home hero now matches your reference layout. I checked it in real Chrome at 1000, 1150, 1280, 1440, 1920 and 390.

- **Overlaps and text:** the cards overlap only at their edges. No card covers another card's text: "What's next", the first highlight, both diagram labels and the first Experience row all stay visible. Hovering the diagram shows its note on top. No console errors, dragging still brings a card to the front, and there's no sideways scroll at 390.
- **Experience card:** now about 578px wide at 1440 and 630px at 1920, so every role fits on one line. At 1280 it's 480px and one role still wraps.
- **Height:** the hero is 1.04× the window height at 1440. At 1280×800 it's 1.17×, a little over the 1.1× target.
- **Changes outside the brief:**
  - The layout container is up to 1560px wide instead of about 1400, because the name card is as wide as its name at full size.
  - I shrank the text on the highlights and Experience cards slightly.
  - Between 1000 and 1279px wide, the highlights card sits in a second row under the name card.

I only changed the hero's rules in `public/mocks/k6.css` and the card tilts in `public/mocks/k6.js`.

Screenshots are in `mocks/_shots`:
- hero-collage-1280-2026-09-30.png
- hero-collage-1440-2026-09-30.png
- hero-collage-1920-2026-09-30.png
- hero-collage-390-2026-09-30.png</result>
<usage><subagent_tokens>195699</subagent_tokens><tool_uses>79</tool_uses><duration_ms>1412136</duration_ms></usage>
</task-notification>

## 2026-09-30 04:30
<task-notification>
<task-id>b624w2zlu</task-id>
<tool-use-id>toolu_018m4pJmvxirUUW7LLzr9cxD</tool-use-id>
<output-file>C:\Users\JASMIN~1\AppData\Local\Temp\claude\C--Users-Jasmine-Gu-portfolio\45566874-35d8-4dfc-8098-78a4ff77cdba\tasks\b624w2zlu.output</output-file>
<status>killed</status>
<summary>Background command "Restart dev server in background" was stopped after reaching its background time limit</summary>
<note>If the work in progress still needs it, start it again with `run_in_background` and a longer `timeout`. If it already had the longest `timeout` allowed, do not restart it. Either way, report that it was stopped.</note>
</task-notification>

## 2026-10-05 11:20
can you please to hackWestern say (26k+ visits within 3 days of launch), for ivey product society add this link https://j-wang.notion.site/Ivey-Product-Society-Fellowship-Hub-2b5eb5d156a4801494facd629e976be8 -> Can you add this to everywhere on the site hackwestern adn IPS are referenced?

## 2026-11-18 03:38
i like messaging D the most... messaging D · not on my resume U should also add like a little title: What I'm currently working on - Lead Dev/PM for HackWestern 13  Link last years + https://www.hackwestern.com/, Previous VP x2 Years Ivey Product Society Fellowship (link it)

## 2026-11-18 04:58
change my writing in my case study for autodesk to this 

<pasted_content id="abea">
[2026-11-18 4:57 AM] Jasmine Gu: The Problem Underneath the Problem
Building an internal data product at Autodesk: from a SQL editor migration to an agentic data workspace.
Summer 2026 · Autodesk · Product Management
In April 2026, PopSQL announced it was shutting down following its acquisition. For many of Autodesk's data teams, this was a pretty big deal. They used PopSQL every day to write queries, explore data, and work through analyses. By September 1, it would be gone. Around 360 people needed somewhere else to go.
That somewhere else was ADP Studio, the SQL editor inside Autodesk's Data Portal. I joined in May as its product manager intern.
On paper, the problem seemed straightforward: get everyone migrated before the deadline. But I quickly realized that getting someone to log into a new tool and getting them to actually use it are two very different things.
People could try ADP Studio once, decide they didn't like it, and go straight back to DBeaver or Snowflake. The migration was mandatory. Adoption wasn't.
I was the only PM on the product. There was no designer, and the engineering team was based in India, with very little overlap in our working hours. Two weeks into the internship, my manager left for a seven-week sabbatical.
For most of the summer, I had to figure out what was actually holding the product back, what we could realistically fix, and where the team should spend its time.
01 — Understanding why people weren't switching
The problem wasn't feature parity.
When I joined, adoption was low. PopSQL was still running, so there wasn't much reason for people to switch. We had around 30 active users, mostly power users who had volunteered to test the new editor. I also inherited a sprawling tracker of bugs, feature requests, and parity gaps.
The obvious conclusion was that we needed to rebuild everything people liked about PopSQL.
But after talking to users, I started questioning that assumption.
ADP Studio was built on Querybook, an open-source SQL editor originally developed at Pinterest. The core functionality worked. People could write and execute queries. The problem was everything around that experience.
One power user I spoke to managed around 20 projects and hundreds of saved queries. Their workflow involved keeping multiple tabs open, duplicating queries, making small changes, comparing results, and gradually working toward an answer. They were essentially using their SQL editor as a notebook.
PopSQL supported that way of working naturally. ADP Studio made it harder.
Some of the differences seemed minor on their own:
Familiar folder structures and saved-query organization were missing.
Users had lost the ability to work across multiple windows.
The available workspace felt cramped compared to what they were used to.
Some existing functionality was technically present but difficult to discover or use.
The interface combined Autodesk components with Querybook's existing architecture, creating an experience that didn't feel particularly cohesive.
Some users even resorted to Chrome workarounds to get more screen space.
Individually, these weren't major feature gaps. Together, they made the experience feel like a downgrade.
I started thinking about SQL editors a little differently. They're closer to an IDE for a developer or Figma for a designer than a simple utility. People build muscle memory around them. They develop workflows, shortcuts, and habits over years.
Even if a new tool supports the same features, switching can mean losing an entire way of working.
That was something our feature parity tracker wasn't capturing.
The constraints behind the product
There was another challenge: the engineering team's priorities had already moved on.
The infrastructure team had done the heavy lifting to get ADP Studio running, and they were excited about bringing Autodesk's internal AI capabilities into the product. From their perspective, the core editor was largely complete.
[2026-11-18 4:57 AM] Jasmine Gu: I understood why. We were building on top of an existing system, and there were real architectural constraints. Some changes required coordination with other teams. Others simply weren't feasible without rethinking parts of Querybook itself.
I had to find a way to improve the product without assuming we could rebuild it from scratch.
02 — Following the problem further
The export button that turned into a governance problem.
As I continued interviewing users, one complaint kept coming up: they couldn't get their data out.
At first, this sounded like a fairly simple feature request. Add an export button.
It wasn't.
PopSQL mostly interacted with product data. ADP Studio connected directly to Autodesk's enterprise data lake, which also contained financial, user, and other sensitive information.
Once data left a governed environment, it no longer had the same access controls, audit trail, or expiration policies. Security had legitimate reasons to be cautious.
Export had already been a point of disagreement before I joined. There had been discussions about everything from blocking exports entirely to allowing them based on data classification, with different levels of access depending on the sensitivity of the underlying data.
I wanted to understand why users needed exports so badly before pushing for another policy discussion.
In July, I mapped out what analysts actually did with their query results. I found that the result was rarely the end of their work. It was usually the middle.
A typical workflow looked something like this:
Stage
What happened
1. Query
Analysts explored raw data in ADP Studio
2. Process
Results moved into Excel or Power BI for cleaning and modeling
3. Analyze
Finance and strategy teams built forecasts, revenue segments, and reports
4. Present
Findings eventually made their way into presentations and leadership decisions
Blocking exports didn't eliminate that workflow. It just pushed people to finish it elsewhere, often through screenshots, copy-pasting, or another SQL tool.
That changed how I approached the conversation with Security, Legal, and Metadata Management. Instead of arguing for an export button, I started explaining what happened to the data after someone ran a query.
We explored several approaches, including classification-gated exports and different levels of access.
But the more I investigated how classification-based gating would work, the more I ran into another problem.
A lot of our tables weren't classified in the first place.
We could build the perfect export workflow, but if the underlying metadata was incomplete, analysts would still hit a wall.
Two problems, one underlying issue.
Around the same time, I was looking at feedback on another feature: the AI assistant.
Its job was to help users answer a seemingly simple question:
Which table should I use?
The assistant was supposed to make data discovery easier by searching table descriptions. But users were telling us it frequently returned the wrong tables.
When I looked into how it worked, the problem became clearer. Tables with incomplete descriptions were difficult to rank accurately, and older and newer versions of the same table could look almost identical.
I started connecting the dots.
<escape> </escape>
Export
AI-assisted discovery
Needed tables to be classified
Needed tables to be properly described
Missing classifications prevented reliable export gating
Incomplete descriptions led to poor search results
Depended on metadata quality
Depended on metadata quality
Both problems were sitting on top of the same underlying issue: our metadata.
This was probably the most important discovery I made that summer.
I didn't own metadata, and I didn't have the authority to fix it. So I started digging through Slack conversations to figure out which team actually did.
Eventually, I found the right owners and brought them the case: the export problem and the AI problem weren't independent. They were both symptoms of the same gap.
[2026-11-18 4:57 AM] Jasmine Gu: The conversations helped connect the work around existing classification backfills and self-serve metadata requests to the broader product problems we were trying to solve.
I didn't build the metadata infrastructure myself. What I did was connect two problems that had been discussed separately, find the people who could address them, and make the case for why they needed to be solved together.
03 — Rethinking the roadmap
Building the foundation before the AI.
By this point, I had inherited a roadmap with five competing directions:
Collaboration
Notebooks and pipelines
Dashboarding
AI-assisted workflows
Core usability
There was no shortage of ideas. The difficult part was deciding which ones were actually worth pursuing.
AI was particularly exciting to the engineering team and leadership. I was excited about it too. The longer-term vision was that analysts wouldn't always need to write SQL themselves. They could ask questions in natural language, discover datasets conversationally, and let agents handle more of the query-writing process.
But I kept coming back to the metadata problem.
If our assistant couldn't reliably identify the right table, adding more AI capabilities wouldn't solve much. It would just create more ways for users to get confidently incorrect answers.
I didn't want us building an impressive AI experience on top of infrastructure that users couldn't trust.
So I reorganized the roadmap around what I thought needed to happen first:
Priority
Focus
Why
01
Unblock the workflow
Address export and the metadata dependencies behind it
02
Improve everyday usability
Make ADP Studio a tool analysts would actually want to use
03
Expand AI-assisted workflows
Build on top of reliable data discovery and infrastructure
Putting AI third didn't mean ignoring it. It meant being more deliberate about what we could realistically deliver and what would make the experience useful.
I wanted to make sure we were solving the problems that prevented people from trusting and using the product every day, while still exploring what the next generation of data tools could look like.
04 — Making the product better in the meantime
From user interviews to working prototypes.
I also knew that prioritizing foundational work couldn't mean spending the entire summer fixing invisible problems.
The people being migrated needed a reason to use ADP Studio now.
There was no designer on the team, so I took on the design work myself. I redesigned 7+ workflows in Figma and built interactive prototypes in Claude Code, allowing users to try actual interactions rather than react to static mockups.
I also put together a 12-component design system to keep the prototypes consistent and make the eventual engineering handoff easier.
A lot of the changes were about making the editor feel more natural.
1. Reorganizing the workspace
The original interface gave almost every action similar visual weight. I reorganized it around the actual workflow: writing a query, running it, and understanding the results. Less frequently used functionality could move out of the way.
2. Supporting the way analysts actually work
I explored ways to give analysts more room to work, including multiple windows and better support for people managing dozens of projects and queries simultaneously.
3. Working directly with query results
Analysts don't just look at a table and move on. They sort, aggregate, investigate unusual values, and go back to the underlying rows to understand what happened. I wanted more of that interaction to happen directly in the editor.
Before handing anything to engineering, I dogfooded more than 12 prototypes. That helped me catch 20+ issues before implementation and reduced the time from concept to validation by approximately 40%.
This was probably my favourite part of the job.
I could hear someone describe a frustrating workflow in an interview and have something interactive to show them later that afternoon.
Building with Claude Code made it much easier to test ideas early, get feedback, and iterate without waiting for a full engineering cycle.
[2026-11-18 4:57 AM] Jasmine Gu: 05 — Exploring AI without pretending it was ready
Putting AI lower on the roadmap didn't mean I stopped exploring it.
I spent time looking at what users actually wanted from an AI-assisted SQL experience, and where our existing infrastructure would struggle.
A few examples stood out:
Concept
What users wanted
What I found
Inline SQL completion
A Cursor-like experience that could complete queries while typing
Our model was fast enough for a chat response, but not fast enough to keep up between keystrokes
Accept/reject AI edits
More control over individual AI-generated changes
When the model reformatted an entire query, the resulting diff was full of noise
Conversational data discovery
Ask the assistant which table to use and why
The experience was only as good as the table descriptions it searched
I wanted to evaluate these ideas with something more objective than whether a demo looked impressive.
So I built a benchmarking framework for our LLM and MCP features, covering more than 20 representative workflows.
We evaluated:
Accuracy: Did the model produce the right answer?
Latency: How long did it take?
Task completion: Could users actually accomplish what they intended?
Trustworthiness: Could users reasonably rely on the output?
The goal was to understand not just whether the model could produce an answer, but whether someone could actually use that answer to complete their work.
I also started thinking about how AI should fit into the editor itself. I wasn't particularly interested in adding another chatbot to the side of an existing interface. I wanted to understand what the whole experience might look like if conversation became a central way of interacting with data.
That thinking would eventually lead to a much bigger project.
06 — Thinking beyond the SQL editor
What if people didn't need to write SQL at all?
Later in the summer, I was asked to step back and write a thesis for where ADP Studio should go.
One idea from leadership stuck with me: what if, eventually, people no longer needed to write SQL at all?
I had already been seeing people use MCPs to interact with their data through tools like Cursor. They could ask questions, generate queries, explore results, and iterate through a conversation.
It made me reconsider what we were actually building.
Rather than bolting a chatbot onto a SQL editor, I started envisioning an agentic workspace designed around the entire data workflow.
You could ask a question, guide an agent through the analysis, run and inspect queries, manipulate results, and build visualizations. The SQL would still be there for anyone who wanted to inspect or edit it, but it wouldn't necessarily be the starting point.
The important part was that the experience needed to support the full workflow, not just generate SQL.
I brought this vision to my director, who saw an opportunity to extend the idea beyond ADP Studio and into the wider Data Portal.
That led to a hackathon-style initiative nicknamed the Avengers, bringing together 10 engineering teams to build toward a shared experience.
It was exciting to see an idea that started with individual user interviews turn into something involving so many different engineering teams.
But it also introduced a completely different challenge.
07 — Building with AI changes how fast you can build. Not how fast you can align.
Working with Claude Code had made prototyping dramatically faster. I could turn an idea into something interactive without waiting for a full engineering cycle.
But as the number of people involved grew, I noticed a different problem.
Building the prototype wasn't necessarily the hard part anymore. Getting everyone to agree on what we were building was.
A working prototype could show an interaction, but it didn't automatically explain the user story, the requirements, the edge cases, or the decisions behind it.
Engineering teams could look at the same prototype and walk away with different interpretations. And when ten teams are working on different pieces of the same experience, those misunderstandings compound quickly.
[2026-11-18 4:57 AM] Jasmine Gu: I started thinking about how to make the prototype itself part of the specification.
Introducing Spec Mode
I built Spec Mode, an experience that placed the working prototype alongside the information engineering teams needed to implement it:
User stories
Product requirements
Previously collected feedback
An interactive, step-by-step walkthrough of the experience
The prototype and its corresponding specification lived side by side, rather than being scattered across separate documents, links, and conversations.
Instead of sending engineers a Figma link, a separate requirements document, and several Slack conversations, I wanted to give them one place where the experience and the reasoning behind it lived together.
It was a small attempt to solve a problem I was seeing more and more often:
AI had made it much easier to build things quickly, but it hadn't made it easier for teams to build the same thing.
08 — What came out of the summer
The work grew considerably beyond the original migration. What started as improving an internal SQL editor evolved into product strategy, usability redesign, AI benchmarking, cross-team coordination, and a vision for a much broader data experience.
A few things I worked on:
<escape> </escape>
Area
Work
Product strategy
Reprioritized the roadmap around user workflows, metadata, usability, and AI readiness
User research
Investigated migration friction and mapped how analysts worked with query results
Design & prototyping
Redesigned 7+ workflows, created a 12-component design system, and built 12+ interactive prototypes
Validation
Caught 20+ issues before engineering implementation and reduced concept-to-validation time by approximately 40%
AI benchmarking
Built an evaluation framework covering 20+ representative LLM and MCP workflows
Product vision
Developed the thesis for an agentic data workspace that helped inform the wider Data Portal initiative
Spec Mode
Built a prototype-driven specification experience to improve alignment across engineering teams
Documentation
Created six handoff documents to preserve product context and decisions for the next PM
I also want to distinguish between the work I owned and the work delivered by the broader team.
A lot of what made the summer successful was collaborative. Engineering built and maintained the underlying product, Security and Legal contributed to governance decisions, and the metadata teams owned the infrastructure that supported classification and discovery.
My contribution was often in connecting those pieces: understanding the user problem, identifying what was underneath it, figuring out who needed to be involved, and turning that into something the team could act on.
09 — What I took away
Looking back, the most interesting part of the internship wasn't any individual feature. It was how often the problem I started with turned out to be a symptom of something else.
Adoption looked like a feature parity problem. After talking to users, I realized it was really about the way analysts worked and the habits they'd built around their tools.
Export looked like a security and policy problem. After mapping the workflow, I realized it was about what happened to data after someone finished querying it.
AI quality looked like a model problem. After investigating how the assistant found tables, I realized it was largely a metadata problem.
I think that's something I'll carry into future product work: I'm much less interested in taking a request at face value than I am in understanding why someone is asking for it in the first place.
A few things I learned about building enterprise AI
1. The model is only one part of the product.
In enterprise AI, the bottleneck usually isn't just the model. It's the systems around it: metadata, permissions, governed access, and whether anyone has documented what a table actually means.
Our assistant struggled to identify the right tables partly because the descriptions underneath it were incomplete. A better model alone wouldn't have fixed that.
[2026-11-18 4:57 AM] Jasmine Gu: 2. Understanding the organization is part of understanding the architecture.
I didn't own every system I needed to change. Sometimes the hardest part was figuring out which team owned a particular piece of infrastructure, why a constraint existed, or who needed to be involved in a decision.
Being the only PM meant I couldn't rely on someone else to fill in those gaps. I had to learn the architecture, ask questions, dig through Slack, and talk to people who understood the system far better than I did.
3. AI makes building faster, but product judgment still matters.
I used AI extensively to get up to speed on unfamiliar parts of the stack. I'd have it quiz me on the architecture until I could hold my own in engineering conversations.
It also made it much easier to go from an idea to an interactive prototype.
But it couldn't tell me how Autodesk's classification system worked, which team owned a particular piece of infrastructure, or why a seemingly arbitrary constraint existed.
That required actually understanding the people and systems behind the product.
If there's one thing I'm proudest of, it's that I kept following problems beyond their original scope.
The export problem and the AI problem initially had nothing to do with each other. It took a lot of conversations and digging to realize they were both pointing to the same thing.
That ended up changing how I thought about the entire product.
</pasted_content id="abea">

## 2026-11-18 05:00
add this motif in [Image #4]


<pasted_content id="abea">
[2026-11-18 4:57 AM] Jasmine Gu: The Problem Underneath the Problem
Building an internal data product at Autodesk: from a SQL editor migration to an agentic data workspace.
Summer 2026 · Autodesk · Product Management
In April 2026, PopSQL announced it was shutting down following its acquisition. For many of Autodesk's data teams, this was a pretty big deal. They used PopSQL every day to write queries, explore data, and work through analyses. By September 1, it would be gone. Around 360 people needed somewhere else to go.
That somewhere else was ADP Studio, the SQL editor inside Autodesk's Data Portal. I joined in May as its product manager intern.
On paper, the problem seemed straightforward: get everyone migrated before the deadline. But I quickly realized that getting someone to log into a new tool and getting them to actually use it are two very different things.
People could try ADP Studio once, decide they didn't like it, and go straight back to DBeaver or Snowflake. The migration was mandatory. Adoption wasn't.
I was the only PM on the product. There was no designer, and the engineering team was based in India, with very little overlap in our working hours. Two weeks into the internship, my manager left for a seven-week sabbatical.
For most of the summer, I had to figure out what was actually holding the product back, what we could realistically fix, and where the team should spend its time.
01 — Understanding why people weren't switching
The problem wasn't feature parity.
When I joined, adoption was low. PopSQL was still running, so there wasn't much reason for people to switch. We had around 30 active users, mostly power users who had volunteered to test the new editor. I also inherited a sprawling tracker of bugs, feature requests, and parity gaps.
The obvious conclusion was that we needed to rebuild everything people liked about PopSQL.
But after talking to users, I started questioning that assumption.
ADP Studio was built on Querybook, an open-source SQL editor originally developed at Pinterest. The core functionality worked. People could write and execute queries. The problem was everything around that experience.
One power user I spoke to managed around 20 projects and hundreds of saved queries. Their workflow involved keeping multiple tabs open, duplicating queries, making small changes, comparing results, and gradually working toward an answer. They were essentially using their SQL editor as a notebook.
PopSQL supported that way of working naturally. ADP Studio made it harder.
Some of the differences seemed minor on their own:
Familiar folder structures and saved-query organization were missing.
Users had lost the ability to work across multiple windows.
The available workspace felt cramped compared to what they were used to.
Some existing functionality was technically present but difficult to discover or use.
The interface combined Autodesk components with Querybook's existing architecture, creating an experience that didn't feel particularly cohesive.
Some users even resorted to Chrome workarounds to get more screen space.
Individually, these weren't major feature gaps. Together, they made the experience feel like a downgrade.
I started thinking about SQL editors a little differently. They're closer to an IDE for a developer or Figma for a designer than a simple utility. People build muscle memory around them. They develop workflows, shortcuts, and habits over years.
Even if a new tool supports the same features, switching can mean losing an entire way of working.
That was something our feature parity tracker wasn't capturing.
The constraints behind the product
There was another challenge: the engineering team's priorities had already moved on.
The infrastructure team had done the heavy lifting to get ADP Studio running, and they were excited about bringing Autodesk's internal AI capabilities into the product. From their perspective, the core editor was largely complete.
[2026-11-18 4:57 AM] Jasmine Gu: I understood why. We were building on top of an existing system, and there were real architectural constraints. Some changes required coordination with other teams. Others simply weren't feasible without rethinking parts of Querybook itself.
I had to find a way to improve the product without assuming we could rebuild it from scratch.
02 — Following the problem further
The export button that turned into a governance problem.
As I continued interviewing users, one complaint kept coming up: they couldn't get their data out.
At first, this sounded like a fairly simple feature request. Add an export button.
It wasn't.
PopSQL mostly interacted with product data. ADP Studio connected directly to Autodesk's enterprise data lake, which also contained financial, user, and other sensitive information.
Once data left a governed environment, it no longer had the same access controls, audit trail, or expiration policies. Security had legitimate reasons to be cautious.
Export had already been a point of disagreement before I joined. There had been discussions about everything from blocking exports entirely to allowing them based on data classification, with different levels of access depending on the sensitivity of the underlying data.
I wanted to understand why users needed exports so badly before pushing for another policy discussion.
In July, I mapped out what analysts actually did with their query results. I found that the result was rarely the end of their work. It was usually the middle.
A typical workflow looked something like this:
Stage
What happened
1. Query
Analysts explored raw data in ADP Studio
2. Process
Results moved into Excel or Power BI for cleaning and modeling
3. Analyze
Finance and strategy teams built forecasts, revenue segments, and reports
4. Present
Findings eventually made their way into presentations and leadership decisions
Blocking exports didn't eliminate that workflow. It just pushed people to finish it elsewhere, often through screenshots, copy-pasting, or another SQL tool.
That changed how I approached the conversation with Security, Legal, and Metadata Management. Instead of arguing for an export button, I started explaining what happened to the data after someone ran a query.
We explored several approaches, including classification-gated exports and different levels of access.
But the more I investigated how classification-based gating would work, the more I ran into another problem.
A lot of our tables weren't classified in the first place.
We could build the perfect export workflow, but if the underlying metadata was incomplete, analysts would still hit a wall.
Two problems, one underlying issue.
Around the same time, I was looking at feedback on another feature: the AI assistant.
Its job was to help users answer a seemingly simple question:
Which table should I use?
The assistant was supposed to make data discovery easier by searching table descriptions. But users were telling us it frequently returned the wrong tables.
When I looked into how it worked, the problem became clearer. Tables with incomplete descriptions were difficult to rank accurately, and older and newer versions of the same table could look almost identical.
I started connecting the dots.
<escape> </escape>
Export
AI-assisted discovery
Needed tables to be classified
Needed tables to be properly described
Missing classifications prevented reliable export gating
Incomplete descriptions led to poor search results
Depended on metadata quality
Depended on metadata quality
Both problems were sitting on top of the same underlying issue: our metadata.
This was probably the most important discovery I made that summer.
I didn't own metadata, and I didn't have the authority to fix it. So I started digging through Slack conversations to figure out which team actually did.
Eventually, I found the right owners and brought them the case: the export problem and the AI problem weren't independent. They were both symptoms of the same gap.
[2026-11-18 4:57 AM] Jasmine Gu: The conversations helped connect the work around existing classification backfills and self-serve metadata requests to the broader product problems we were trying to solve.
I didn't build the metadata infrastructure myself. What I did was connect two problems that had been discussed separately, find the people who could address them, and make the case for why they needed to be solved together.
03 — Rethinking the roadmap
Building the foundation before the AI.
By this point, I had inherited a roadmap with five competing directions:
Collaboration
Notebooks and pipelines
Dashboarding
AI-assisted workflows
Core usability
There was no shortage of ideas. The difficult part was deciding which ones were actually worth pursuing.
AI was particularly exciting to the engineering team and leadership. I was excited about it too. The longer-term vision was that analysts wouldn't always need to write SQL themselves. They could ask questions in natural language, discover datasets conversationally, and let agents handle more of the query-writing process.
But I kept coming back to the metadata problem.
If our assistant couldn't reliably identify the right table, adding more AI capabilities wouldn't solve much. It would just create more ways for users to get confidently incorrect answers.
I didn't want us building an impressive AI experience on top of infrastructure that users couldn't trust.
So I reorganized the roadmap around what I thought needed to happen first:
Priority
Focus
Why
01
Unblock the workflow
Address export and the metadata dependencies behind it
02
Improve everyday usability
Make ADP Studio a tool analysts would actually want to use
03
Expand AI-assisted workflows
Build on top of reliable data discovery and infrastructure
Putting AI third didn't mean ignoring it. It meant being more deliberate about what we could realistically deliver and what would make the experience useful.
I wanted to make sure we were solving the problems that prevented people from trusting and using the product every day, while still exploring what the next generation of data tools could look like.
04 — Making the product better in the meantime
From user interviews to working prototypes.
I also knew that prioritizing foundational work couldn't mean spending the entire summer fixing invisible problems.
The people being migrated needed a reason to use ADP Studio now.
There was no designer on the team, so I took on the design work myself. I redesigned 7+ workflows in Figma and built interactive prototypes in Claude Code, allowing users to try actual interactions rather than react to static mockups.
I also put together a 12-component design system to keep the prototypes consistent and make the eventual engineering handoff easier.
A lot of the changes were about making the editor feel more natural.
1. Reorganizing the workspace
The original interface gave almost every action similar visual weight. I reorganized it around the actual workflow: writing a query, running it, and understanding the results. Less frequently used functionality could move out of the way.
2. Supporting the way analysts actually work
I explored ways to give analysts more room to work, including multiple windows and better support for people managing dozens of projects and queries simultaneously.
3. Working directly with query results
Analysts don't just look at a table and move on. They sort, aggregate, investigate unusual values, and go back to the underlying rows to understand what happened. I wanted more of that interaction to happen directly in the editor.
Before handing anything to engineering, I dogfooded more than 12 prototypes. That helped me catch 20+ issues before implementation and reduced the time from concept to validation by approximately 40%.
This was probably my favourite part of the job.
I could hear someone describe a frustrating workflow in an interview and have something interactive to show them later that afternoon.
Building with Claude Code made it much easier to test ideas early, get feedback, and iterate without waiting for a full engineering cycle.
[2026-11-18 4:57 AM] Jasmine Gu: 05 — Exploring AI without pretending it was ready
Putting AI lower on the roadmap didn't mean I stopped exploring it.
I spent time looking at what users actually wanted from an AI-assisted SQL experience, and where our existing infrastructure would struggle.
A few examples stood out:
Concept
What users wanted
What I found
Inline SQL completion
A Cursor-like experience that could complete queries while typing
Our model was fast enough for a chat response, but not fast enough to keep up between keystrokes
Accept/reject AI edits
More control over individual AI-generated changes
When the model reformatted an entire query, the resulting diff was full of noise
Conversational data discovery
Ask the assistant which table to use and why
The experience was only as good as the table descriptions it searched
I wanted to evaluate these ideas with something more objective than whether a demo looked impressive.
So I built a benchmarking framework for our LLM and MCP features, covering more than 20 representative workflows.
We evaluated:
Accuracy: Did the model produce the right answer?
Latency: How long did it take?
Task completion: Could users actually accomplish what they intended?
Trustworthiness: Could users reasonably rely on the output?
The goal was to understand not just whether the model could produce an answer, but whether someone could actually use that answer to complete their work.
I also started thinking about how AI should fit into the editor itself. I wasn't particularly interested in adding another chatbot to the side of an existing interface. I wanted to understand what the whole experience might look like if conversation became a central way of interacting with data.
That thinking would eventually lead to a much bigger project.
06 — Thinking beyond the SQL editor
What if people didn't need to write SQL at all?
Later in the summer, I was asked to step back and write a thesis for where ADP Studio should go.
One idea from leadership stuck with me: what if, eventually, people no longer needed to write SQL at all?
I had already been seeing people use MCPs to interact with their data through tools like Cursor. They could ask questions, generate queries, explore results, and iterate through a conversation.
It made me reconsider what we were actually building.
Rather than bolting a chatbot onto a SQL editor, I started envisioning an agentic workspace designed around the entire data workflow.
You could ask a question, guide an agent through the analysis, run and inspect queries, manipulate results, and build visualizations. The SQL would still be there for anyone who wanted to inspect or edit it, but it wouldn't necessarily be the starting point.
The important part was that the experience needed to support the full workflow, not just generate SQL.
I brought this vision to my director, who saw an opportunity to extend the idea beyond ADP Studio and into the wider Data Portal.
That led to a hackathon-style initiative nicknamed the Avengers, bringing together 10 engineering teams to build toward a shared experience.
It was exciting to see an idea that started with individual user interviews turn into something involving so many different engineering teams.
But it also introduced a completely different challenge.
07 — Building with AI changes how fast you can build. Not how fast you can align.
Working with Claude Code had made prototyping dramatically faster. I could turn an idea into something interactive without waiting for a full engineering cycle.
But as the number of people involved grew, I noticed a different problem.
Building the prototype wasn't necessarily the hard part anymore. Getting everyone to agree on what we were building was.
A working prototype could show an interaction, but it didn't automatically explain the user story, the requirements, the edge cases, or the decisions behind it.
Engineering teams could look at the same prototype and walk away with different interpretations. And when ten teams are working on different pieces of the same experience, those misunderstandings compound quickly.
[2026-11-18 4:57 AM] Jasmine Gu: I started thinking about how to make the prototype itself part of the specification.
Introducing Spec Mode
I built Spec Mode, an experience that placed the working prototype alongside the information engineering teams needed to implement it:
User stories
Product requirements
Previously collected feedback
An interactive, step-by-step walkthrough of the experience
The prototype and its corresponding specification lived side by side, rather than being scattered across separate documents, links, and conversations.
Instead of sending engineers a Figma link, a separate requirements document, and several Slack conversations, I wanted to give them one place where the experience and the reasoning behind it lived together.
It was a small attempt to solve a problem I was seeing more and more often:
AI had made it much easier to build things quickly, but it hadn't made it easier for teams to build the same thing.
08 — What came out of the summer
The work grew considerably beyond the original migration. What started as improving an internal SQL editor evolved into product strategy, usability redesign, AI benchmarking, cross-team coordination, and a vision for a much broader data experience.
A few things I worked on:
<escape> </escape>
Area
Work
Product strategy
Reprioritized the roadmap around user workflows, metadata, usability, and AI readiness
User research
Investigated migration friction and mapped how analysts worked with query results
Design & prototyping
Redesigned 7+ workflows, created a 12-component design system, and built 12+ interactive prototypes
Validation
Caught 20+ issues before engineering implementation and reduced concept-to-validation time by approximately 40%
AI benchmarking
Built an evaluation framework covering 20+ representative LLM and MCP workflows
Product vision
Developed the thesis for an agentic data workspace that helped inform the wider Data Portal initiative
Spec Mode
Built a prototype-driven specification experience to improve alignment across engineering teams
Documentation
Created six handoff documents to preserve product context and decisions for the next PM
I also want to distinguish between the work I owned and the work delivered by the broader team.
A lot of what made the summer successful was collaborative. Engineering built and maintained the underlying product, Security and Legal contributed to governance decisions, and the metadata teams owned the infrastructure that supported classification and discovery.
My contribution was often in connecting those pieces: understanding the user problem, identifying what was underneath it, figuring out who needed to be involved, and turning that into something the team could act on.
09 — What I took away
Looking back, the most interesting part of the internship wasn't any individual feature. It was how often the problem I started with turned out to be a symptom of something else.
Adoption looked like a feature parity problem. After talking to users, I realized it was really about the way analysts worked and the habits they'd built around their tools.
Export looked like a security and policy problem. After mapping the workflow, I realized it was about what happened to data after someone finished querying it.
AI quality looked like a model problem. After investigating how the assistant found tables, I realized it was largely a metadata problem.
I think that's something I'll carry into future product work: I'm much less interested in taking a request at face value than I am in understanding why someone is asking for it in the first place.
A few things I learned about building enterprise AI
1. The model is only one part of the product.
In enterprise AI, the bottleneck usually isn't just the model. It's the systems around it: metadata, permissions, governed access, and whether anyone has documented what a table actually means.
Our assistant struggled to identify the right tables partly because the descriptions underneath it were incomplete. A better model alone wouldn't have fixed that.
[2026-11-18 4:57 AM] Jasmine Gu: 2. Understanding the organization is part of understanding the architecture.
I didn't own every system I needed to change. Sometimes the hardest part was figuring out which team owned a particular piece of infrastructure, why a constraint existed, or who needed to be involved in a decision.
Being the only PM meant I couldn't rely on someone else to fill in those gaps. I had to learn the architecture, ask questions, dig through Slack, and talk to people who understood the system far better than I did.
3. AI makes building faster, but product judgment still matters.
I used AI extensively to get up to speed on unfamiliar parts of the stack. I'd have it quiz me on the architecture until I could hold my own in engineering conversations.
It also made it much easier to go from an idea to an interactive prototype.
But it couldn't tell me how Autodesk's classification system worked, which team owned a particular piece of infrastructure, or why a seemingly arbitrary constraint existed.
That required actually understanding the people and systems behind the product.
If there's one thing I'm proudest of, it's that I kept following problems beyond their original scope.
The export problem and the AI problem initially had nothing to do with each other. It took a lot of conversations and digging to realize they were both pointing to the same thing.
That ended up changing how I thought about the entire product.
</pasted_content id="abea">

## 2026-11-18 05:11
add a cool assymettric asci in the background of mock v32, and when u click back to home it takes u to the home page of mock v 32... instead of an orange dot... do a blue mouse inthe same color and theme... same with all the work tabs make them the same layout and theme... at the top have something liek this  with a brief over  use typography and font like this

  use typography and font like this  use typography and font like this










view... and can u use typography and font like this 
────────────────────────────────────────────────────────────────────────────────────────[Image #5] [Image #6]

## 2026-11-18 05:26
Hi! I'm Jasmine. Nice to meet you.

I'm in my final year studying Computer Science and Business at [Western / Ivey](http://localhost:3001/mocks/home-v17#western). I'm a bit of a tech nerd, but I also love meeting people, travelling, trying new restaurants, and generally saying yes to things.

I've spent the last few years building software across startups and big tech, most recently at Tesla and Intuit. More recently, I ventured into product at [Autodesk](http://localhost:3001/mocks/home-v17#autodesk). I love being close to the technology, the people using it, and the problems worth solving.

Outside of work, you'll find me playing Catan (very competitively), at poker club, or building [little tools](http://localhost:3001/mocks/home-v17#tools) make this my new intro pleaseeee to fix everyday annoyances.

I'm looking for my next adventure in NYC or the Bay Area. Come say hi! make this my new intro please

## 2026-11-18 15:54
so is my http://localhost:3001/ the version that is deployed now

## 2026-12-07 18:35
<pasted_content id="8950">
I love this style and structure - simple and easy to understnad
https://www.cynthwang.com/projects
Some type of beautiful motif at the top. is what im aiming for
-> with the popups
Some interesting popup at the start
-> with a name animation?
-> https://antwi.dev (https://antwi.dev/)

Great case studies:
Cynthia:
I also really enjoy the way she writes the case studies
-> https://www.cynthwang.com/projects/veros
Rachel's:

Cynthia Wang (https://cynthwang.com/projects)
</pasted_content id="8950">

 Can u recreate my site EXACTLY like cynthias -> but just leave the motif blank for now, i want to create a similar artistic peice

## 2026-12-08 17:21
perfecttyesss so here is some inspo for my art and motif style /var/folders/s7/0pkl08k974lfwcx3b2ky05440000gn/T/TemporaryItems/NSIRD_screencaptureui_7SmLrV/Screenshot\ 2026-12-08\ at\ 5.08.49 PM.png  -> 

<pasted_content id="78ea">
# Build: Sticker board that peels onto a to-do list

You are implementing a UI animation from a reference clip. Read the whole brief, open the reference links (the keyframe sheet shows the motion frame by frame), then build it as a self-contained component with a small demo screen. Match the reference closely; where the brief and the footage disagree, follow the footage.

## Goal
Build a sticker board in React + GSAP (with Draggable).

## Stack
React 18 + TypeScript, Framer Motion (`motion/react`) for animation, Tailwind CSS for styling.

## Structure
- Left: a grid of die-cut stickers with white borders and soft shadows (yellow star, green cup, Hello-Kitty-style face, sushi, pink bow, heart, fish, tower).
- Right: a lined notebook page with a handwritten-style to-do list ('redesign my portfolio' struck through, 'resist the urge to redesign it again', 'map every place I've cried in grad school').

## Motion spec
- A RESET button returns all stickers with a staggered fly-back.

## Interactions
- Hovering a sticker lifts its corner (a peel curl via clip-path and a gradient for the back).
- Dragging peels it off, it follows the cursor with rotation from velocity, and dropping it on the page slaps it down with a squash, a tiny shadow tightening and a 'thwack' sound; the spot on the board shows an empty outline.

## Edge cases
- Respect reduced motion.
- Rapid repeated input must not break or queue up the animation.

## Done when
- [ ] Hovering a sticker lifts its corner (a peel curl via clip-path and a gradient for the back) — works as described.
- [ ] Dragging peels it off, it follows the cursor with rotation from velocity, and dropping it on the page slaps it down with a squash, a tiny shadow tightening and a 'thwack' sound; the spot on the board shows an empty outline — works as described.
- [ ] Runs at 60fps; only transform and opacity animate (no layout thrash).
- [ ] Animations are interruptible: a new input mid-animation retargets smoothly instead of jumping.
- [ ] With prefers-reduced-motion, movement is replaced by fades or instant changes.
- [ ] Side by side with the reference video and keyframes, timing, easing and layout match.

## Reference
- Keyframes (6 frames, left to right, top to bottom): https://kitesmotion.com/frames/sticker-board-that-peels-onto-a-to-do-list-221074.jpg
- Video (HD): https://video.twimg.com/amplify_video/2112800778091933696/vid/avc1/1662x1080/Ocy7N4Mg5kWuXSj2.mp4?tag=29
- Poster frame: https://pbs.twimg.com/media/HVItHRUWEAAXRlB.jpg?name=large
- Clip page: https://kitesmotion.com/a/sticker-board-that-peels-onto-a-to-do-list-221074
- Original post: https://x.com/workcinprogress/status/2112800799361221074
</pasted_content id="78ea">

 But i want the motif of the rest of my personal website to follow thisminimalist style! But i want it to be the sticker onto a macbook instead of a to do list! /Users/jasmine/Downloads/uiinspo-1175.mp4 I also want to create an animation like this you peel to get started ->or explore the play area could be cool.. -> recreate this /Users/jasmine/Downloads/uiinspo-1166.mp4  I also love this... show this and add this to my library of things that i possibly want to reference. /Users/jasmine/Downloads/uiinspo-1098.mp4 use this as well and save it... have a mocks page for the ones i want to just add to a library of things.. THe motif hshould be like stickers on a macbook... then following cynthia's style

## 2026-12-08 17:10
Motif inspo: "sticker board that peels onto a to-do list" (saved in context/refs-stickers/). Wants the motif to be **stickers on a MacBook** in that minimalist style, then the rest follows Cynthia's style. Also: a "peel to get started" / "explore the play area" animation (recreate uiinspo-1166.mp4), uiinspo-1175.mp4 (stickers on macbook?), uiinspo-1098.mp4 (save to a library). Wants a mocks library page for references she might use later. Screenshot "Screenshot 2026-12-08 at 5.08.49 PM.png" = art/motif style inspo.
Files are on her Mac (/Users/jasmine/Downloads, /var/folders/...), not reachable from the Windows PC. Waiting on them.

## 2026-12-08 17:31
yes start it from the sticker board ref I want this type of look -> taking a model of a Macbook pro (and u see it and u can open the screen onto the macbook https://roelvangils.github.io/magic-hinge/ where you can then play around with parts of my website

## 2026-12-08 18:04
i lie thes copable stickers https://framer.com/m/PeelableStickers-PQ9fwB.js@f0BpsEvBLndzilAr7fXW

## 2026-12-08 18:08
<pasted_content id="78ea">
asmine gu@DESKTOP-H6D0RG9 C:\Users\Jasmine Gu>ssh-keygen -t ed25519 -N "" -f "$HOME/.ssh/id_ed25519" && cat "$HOME/.ssh/id_ed25519.pub"                     
Generating public/private ed25519 key pair.
Saving key "$HOME/.ssh/id_ed25519" failed: No such file or directory

jasmine gu@DESKTOP-H6D0RG9 C:\Users\Jasmine Gu>
</pasted_content id="78ea">
