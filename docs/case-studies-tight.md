# Case studies, impact-first versions

Date: 13 December 2026. Source of truth for the "impact-first" tabs in the Google Doc "Website Case Studies" and for the narrative rebuild mock.

Format (from the "Tesla, short format" tab): Title · Subtitle · meta line · Role / Timeline / Scope / Goal · Impact · Overview · What I built · Highlight (Problem → Decision → Result) · What I learned. Visual notes are in italics. Every number below comes from the existing case study, your resume or the Hack Western repo notes; anything missing is a [placeholder].

Critiques applied to all four:
- Too long. Each one now reads in under two minutes (about 350 to 550 words). Detail moves into visuals.
- Impact comes first, as a short list of exact numbers, before the story.
- One highlight per case study, told as problem → decision → result, instead of five or seven sections.
- What I learned is two lines, not two paragraphs.

---

## Tesla

**Title:** Building reusable factory software
**Subtitle:** Frontend for the ML systems that watch Tesla's factory cameras.
**Meta:** JASMINE GU · SUMMER 2025 · FRONTEND ENGINEERING INTERN

- **Role:** Frontend Engineering Intern
- **Timeline:** May to August 2025
- **Scope:** Operator-facing ML factory software · Video tooling for ML inference · Design system components · React and TypeScript
- **Goal:** Turn factory-camera inference into workflows operators can act on

### Impact
- **~40%** faster time-to-insight for operations teams
- **~20%** faster page loads
- **10+** production components reused across factory workflows
- Used in **4 factories**: Shanghai, Fremont, Austin and Berlin

### Overview
Tesla runs ML models on footage from its factory cameras. Operators, ML engineers and technicians use the results to investigate what's happening on the line. I built the frontend that turns those detections into one loop they can act on: review → filter → inspect → act → go back without losing context.

*Visual: the investigation loop as five steps, with a screenshot (mock data) under each.*

### What I built
- **Live charts and tables** that update in real time without moving what you're looking at.
- **A video investigation view** that keeps footage in sync with detection data.
- **Protected video streaming** with authentication and custom headers, built with the backend team.
- **Faster loading** through lazy loading, parallel fetching, skeletons and memoization.
- **A reusable component library** of tables, filters, charts and investigation patterns.

### Highlight: live updates kept resetting the video
**Problem.** Video and detection data lived in one piece of state. Every metadata update could remount the player, so an operator mid-investigation lost their place.
*Visual (before): a detection update arrives and the player jumps back to 0:00.*
**Decision.** One shared state → video state and metadata state that update independently.
**Result.** Detections keep streaming in beside the video while it keeps playing. A small change that decided whether someone could finish an investigation.
*Visual (after): the video keeps playing while the side panel updates.*

### What I learned
- **Architecture is user experience.** Splitting two pieces of state decided whether someone kept their place.
- **Performance is a product problem.** A faster page matters because someone gets their answer sooner.

---

## Autodesk

**Title:** The problem underneath the problem
**Subtitle:** Getting 360 analysts to actually use a new SQL editor before the old one shut down.
**Meta:** JASMINE GU · SUMMER 2026 · TECHNICAL PLATFORM PRODUCT MANAGER INTERN

- **Role:** Technical Platform Product Manager Intern, the only PM on the product
- **Timeline:** May to August 2026
- **Scope:** ADP Studio, the SQL editor in Autodesk's Data Portal · Roadmap · Research, design and prototyping · AI benchmarking
- **Goal:** Move about 360 PopSQL users to ADP Studio before September 1, and get them to use it

### Impact
- **~30 → [metric: active users on Sept 1]** active users of ADP Studio
- **20+** issues caught before engineering built them, with **~40%** faster concept-to-validation
- **20+** LLM and MCP workflows benchmarked on accuracy, latency, task completion and trust
- **10** engineering teams joined the Data Portal initiative that grew out of my agentic workspace thesis
- **6** handoff docs so the next PM starts with full context

### Overview
PopSQL was shutting down on September 1, and about 360 Autodesk analysts had to move to ADP Studio. The migration was mandatory. Adoption wasn't. I was the only PM, with no designer, an engineering team in India and a manager on a seven-week sabbatical.

*Visual: PopSQL → ADP Studio, with "moved" and "adopted" drawn as two separate lines.*

### What I built
- **A roadmap reset:** unblock the workflow first, then everyday usability, then AI.
- **7+ redesigned workflows** and a **12-component design system**, tested through **12+ interactive prototypes** built in Claude Code.
- **An AI benchmark** for 20+ LLM and MCP workflows.
- **Spec Mode:** the working prototype next to its user stories, requirements and feedback, so ten teams built the same thing.

*Visual: before and after of the editor (mock data), then a 30-second Spec Mode walkthrough.*

### Highlight: export and AI were failing for the same reason
**Problem.** Analysts kept asking for an export button. The AI assistant kept picking the wrong table. Two complaints from two groups of people.
**Decision.** Argue for an export button → trace what happens to the data after the query.
**Result.** Both came back to one gap: tables nobody had classified or described. Export needed classifications to gate safely; the assistant needed descriptions to rank tables. I found the metadata team that owned it and tied their backfills to both product problems.
*Visual: a root-cause tree. "Analysts can't export" and "AI picks the wrong table" both point down to "tables lack classification and descriptions."*

### What I learned
- **In enterprise AI, the model is one part of the product.** Metadata and permissions decided the assistant's quality more than the model did.
- **Understanding the org is part of the architecture.** Half the job was finding who owned a system, and why a constraint existed.

---

## Intuit

**Title:** Sign-up flows for TurboTax
**Subtitle:** Onboarding UI that helps more people finish signing up.
**Meta:** JASMINE GU · SUMMER 2024 · FRONTEND ENGINEER INTERN

- **Role:** Frontend Engineer Intern
- **Timeline:** May to August 2024
- **Scope:** TurboTax sign-up and onboarding · A/B tested UI variations · React, TypeScript, HTML and CSS
- **Goal:** Build sign-up experiences that reduce drop-off

### Impact
- **+35%** user engagement on the Credit Karma × TurboTax campaign experience I coded [define "engagement": clicks, sign-ups or time on page]
- **10+** reusable components, **3** animations and **4** pages shipped
- A/B tests across onboarding, iterated on real user behaviour

### Overview
Every extra second or confusing step in sign-up costs TurboTax customers. I built the screens people see first, with attention to small details, motion and responsiveness, and tested variations to see which ones kept people moving.

*Visual: the sign-up flow as 4 screens in a row, with the A/B variant shown under the one it changed.*

### What I built
- **Interactive cards, accordions and banners** as reusable components for the onboarding team.
- **3 animations** that guide people from one step to the next.
- **The Credit Karma × TurboTax campaign experience**, end to end.

### Highlight: the Credit Karma × TurboTax campaign
**Problem.** [one line: what the campaign needed people to do, and what got in the way]
**Decision.** [one line: the design or build choice you made, written as "X → Y"]
**Result.** Engagement rose 35%.
*Visual: the campaign page, with the part that drove the lift called out.*

### What I learned
- **Craft is measurable.** Small UI details showed up in the A/B results.
- [second lesson, one line]

---

## Hack Western 13

**Title:** Building the sponsor weekend in six days
**Subtitle:** The sponsor portal, coffee chats and judging tools for Hack Western 13, built in a week and run live.
**Meta:** JASMINE GU · NOVEMBER 2026 · CO-LEAD, WEB TEAM

- **Role:** Web team co-lead (with Luka Lucian); designer and engineer of the sponsor dashboard
- **Timeline:** November 14 to 22, 2026
- **Scope:** Sponsor portal · Coffee chats · Sponsor judging and organizer views · Google Sheets, Postgres, Slack and Vercel cron
- **Goal:** Give sponsors, organizers and hackers a tool they'd use once, under pressure, with no training

### Impact
- **6 days** from first commit to a live event
- **15 sponsors** (11 in person, 4 digital) ran their weekend through it
- **43 coffee chats** accepted through Slack in one day, by 11 reps from 4 sponsors [confirm final count]
- **37 teams** shortlisted for sponsor judging in **15 minutes**, then scheduled into 6-minute slots automatically
- **~1,300** tests across the sponsor, Slack and sheet code (some by teammates)
- The web team went from **3** tools last year to **9** this year, with **6** engineers

### Overview
Sponsors pay to meet hackers: booth chats, coffee chats with recruiters, and judging their own prize tracks. Last year that ran on one Google Sheet, Slack messages and the sponsorship team's memory. I had six days to replace it without taking the sheet away from the people who already worked in it.

*Visual: the four users (sponsor rep, HW lead, organizer, hacker) with the one screen or message each one sees.*

### What I built
- **A sponsor portal** opened from a link with no login, showing only that sponsor's booth, rooms and schedule.
- **Coffee chats by badge scan:** the rep scans, the hacker gets a Slack DM with Accept and Decline.
- **Sponsor judging** on top of a teammate's judging system, plus the organizer judging board.
- **Ping bots** on a Vercel cron, with a log page to check they're alive.

### Highlight: where should the truth live?
**Problem.** The sponsorship team ran everything from a sheet. Coffee chats needed rules (no double booking, room limits) that a sheet can't enforce.
**Decision.** Two-way sync, or move everything into the app → split by who owns the data. The sheet owns setup; Postgres owns what happens at the event and mirrors it back to locked tabs.
**Result.** The availability deadline moved three times, judging rules changed Sunday morning and rooms changed. Most of it was a cell edit, not a deploy.
*Visual: Sheet → App → Postgres → Slack, with arrows labelled "reads every minute", "mirrors back" and "Accept / Decline".*

### What I learned
- **Put the truth where people already work.** Not fighting the sheet meant most weekend changes never needed me.
- **A live event is a different kind of user.** Nobody reads instructions at a booth, so every screen got one job.

---

## Placeholders to fill

| Placeholder | Case study |
|---|---|
| [metric: active users on Sept 1] | Autodesk |
| [define "engagement"] | Intuit |
| Campaign problem and decision lines, second lesson | Intuit |
| [confirm final count] of coffee chats | Hack Western |
| Hack Western 12 tool count (3) is from the doc's "Previously" list: live site and application portal, hacker portal, QR scanning. Check it. | Hack Western |
