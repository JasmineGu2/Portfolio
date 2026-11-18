---
title: Autodesk case study
updated: 2026-11-18
---

<!--
The /work/autodesk write-up. Jazz pasted this version on 2026-11-18; it replaces lib/portfolio/case-studies/autodesk-article.ts.
How this file is read (lib/portfolio/case-studies/markdown.ts):
- `# ` line: the page title. `Dek:` the line under it. `Eyebrow:` the small line above it. `Meta:` the byline, parts split by " · ".
- `## ` starts a section (it shows in the side list). `TOC:` right under it sets a shorter side-list name.
- `> ` a pulled-out line (emphasis). `### ` a small heading inside a section.
- `- ` lines make a bullet list. Lines starting with `|` make a table (first row is the header; no separator row needed).
- Anything else is a paragraph. Blank lines separate blocks.
-->

Eyebrow: Autodesk · ADP Studio · 2026
# The Problem Underneath the Problem
Dek: Building an internal data product at Autodesk: from a SQL editor migration to an agentic data workspace.
Meta: Summer 2026 · Autodesk · Product Management

## Overview

In April 2026, PopSQL announced it was shutting down following its acquisition. For many of Autodesk's data teams, this was a pretty big deal. They used PopSQL every day to write queries, explore data, and work through analyses. By September 1, it would be gone. Around 360 people needed somewhere else to go.

That somewhere else was ADP Studio, the SQL editor inside Autodesk's Data Portal. I joined in May as its product manager intern.

On paper, the problem seemed straightforward: get everyone migrated before the deadline. But I quickly realized that getting someone to log into a new tool and getting them to actually use it are two very different things.

People could try ADP Studio once, decide they didn't like it, and go straight back to DBeaver or Snowflake. The migration was mandatory. Adoption wasn't.

I was the only PM on the product. There was no designer, and the engineering team was based in India, with very little overlap in our working hours. Two weeks into the internship, my manager left for a seven-week sabbatical.

For most of the summer, I had to figure out what was actually holding the product back, what we could realistically fix, and where the team should spend its time.

## 01 — Understanding why people weren't switching
TOC: Why people weren't switching

> The problem wasn't feature parity.

When I joined, adoption was low. PopSQL was still running, so there wasn't much reason for people to switch. We had around 30 active users, mostly power users who had volunteered to test the new editor. I also inherited a sprawling tracker of bugs, feature requests, and parity gaps.

The obvious conclusion was that we needed to rebuild everything people liked about PopSQL.

But after talking to users, I started questioning that assumption.

ADP Studio was built on Querybook, an open-source SQL editor originally developed at Pinterest. The core functionality worked. People could write and execute queries. The problem was everything around that experience.

One power user I spoke to managed around 20 projects and hundreds of saved queries. Their workflow involved keeping multiple tabs open, duplicating queries, making small changes, comparing results, and gradually working toward an answer. They were essentially using their SQL editor as a notebook.

PopSQL supported that way of working naturally. ADP Studio made it harder.

Some of the differences seemed minor on their own:

- Familiar folder structures and saved-query organization were missing.
- Users had lost the ability to work across multiple windows.
- The available workspace felt cramped compared to what they were used to.
- Some existing functionality was technically present but difficult to discover or use.
- The interface combined Autodesk components with Querybook's existing architecture, creating an experience that didn't feel particularly cohesive.

Some users even resorted to Chrome workarounds to get more screen space.

Individually, these weren't major feature gaps. Together, they made the experience feel like a downgrade.

I started thinking about SQL editors a little differently. They're closer to an IDE for a developer or Figma for a designer than a simple utility. People build muscle memory around them. They develop workflows, shortcuts, and habits over years.

Even if a new tool supports the same features, switching can mean losing an entire way of working.

That was something our feature parity tracker wasn't capturing.

### The constraints behind the product

There was another challenge: the engineering team's priorities had already moved on.

The infrastructure team had done the heavy lifting to get ADP Studio running, and they were excited about bringing Autodesk's internal AI capabilities into the product. From their perspective, the core editor was largely complete.

I understood why. We were building on top of an existing system, and there were real architectural constraints. Some changes required coordination with other teams. Others simply weren't feasible without rethinking parts of Querybook itself.

I had to find a way to improve the product without assuming we could rebuild it from scratch.

## 02 — Following the problem further
TOC: Following the problem further

> The export button that turned into a governance problem.

As I continued interviewing users, one complaint kept coming up: they couldn't get their data out.

At first, this sounded like a fairly simple feature request. Add an export button.

It wasn't.

PopSQL mostly interacted with product data. ADP Studio connected directly to Autodesk's enterprise data lake, which also contained financial, user, and other sensitive information.

Once data left a governed environment, it no longer had the same access controls, audit trail, or expiration policies. Security had legitimate reasons to be cautious.

Export had already been a point of disagreement before I joined. There had been discussions about everything from blocking exports entirely to allowing them based on data classification, with different levels of access depending on the sensitivity of the underlying data.

I wanted to understand why users needed exports so badly before pushing for another policy discussion.

In July, I mapped out what analysts actually did with their query results. I found that the result was rarely the end of their work. It was usually the middle.

A typical workflow looked something like this:

| Stage | What happened
| 1. Query | Analysts explored raw data in ADP Studio
| 2. Process | Results moved into Excel or Power BI for cleaning and modeling
| 3. Analyze | Finance and strategy teams built forecasts, revenue segments, and reports
| 4. Present | Findings eventually made their way into presentations and leadership decisions

Blocking exports didn't eliminate that workflow. It just pushed people to finish it elsewhere, often through screenshots, copy-pasting, or another SQL tool.

That changed how I approached the conversation with Security, Legal, and Metadata Management. Instead of arguing for an export button, I started explaining what happened to the data after someone ran a query.

We explored several approaches, including classification-gated exports and different levels of access.

But the more I investigated how classification-based gating would work, the more I ran into another problem.

A lot of our tables weren't classified in the first place.

We could build the perfect export workflow, but if the underlying metadata was incomplete, analysts would still hit a wall.

### Two problems, one underlying issue.

Around the same time, I was looking at feedback on another feature: the AI assistant.

Its job was to help users answer a seemingly simple question:

> Which table should I use?

The assistant was supposed to make data discovery easier by searching table descriptions. But users were telling us it frequently returned the wrong tables.

When I looked into how it worked, the problem became clearer. Tables with incomplete descriptions were difficult to rank accurately, and older and newer versions of the same table could look almost identical.

I started connecting the dots.

| Export | AI-assisted discovery
| Needed tables to be classified | Needed tables to be properly described
| Missing classifications prevented reliable export gating | Incomplete descriptions led to poor search results
| Depended on metadata quality | Depended on metadata quality

Both problems were sitting on top of the same underlying issue: our metadata.

This was probably the most important discovery I made that summer.

I didn't own metadata, and I didn't have the authority to fix it. So I started digging through Slack conversations to figure out which team actually did.

Eventually, I found the right owners and brought them the case: the export problem and the AI problem weren't independent. They were both symptoms of the same gap.

The conversations helped connect the work around existing classification backfills and self-serve metadata requests to the broader product problems we were trying to solve.

I didn't build the metadata infrastructure myself. What I did was connect two problems that had been discussed separately, find the people who could address them, and make the case for why they needed to be solved together.

## 03 — Rethinking the roadmap
TOC: Rethinking the roadmap

> Building the foundation before the AI.

By this point, I had inherited a roadmap with five competing directions:

- Collaboration
- Notebooks and pipelines
- Dashboarding
- AI-assisted workflows
- Core usability

There was no shortage of ideas. The difficult part was deciding which ones were actually worth pursuing.

AI was particularly exciting to the engineering team and leadership. I was excited about it too. The longer-term vision was that analysts wouldn't always need to write SQL themselves. They could ask questions in natural language, discover datasets conversationally, and let agents handle more of the query-writing process.

But I kept coming back to the metadata problem.

If our assistant couldn't reliably identify the right table, adding more AI capabilities wouldn't solve much. It would just create more ways for users to get confidently incorrect answers.

I didn't want us building an impressive AI experience on top of infrastructure that users couldn't trust.

So I reorganized the roadmap around what I thought needed to happen first:

| Priority | Focus | Why
| 01 | Unblock the workflow | Address export and the metadata dependencies behind it
| 02 | Improve everyday usability | Make ADP Studio a tool analysts would actually want to use
| 03 | Expand AI-assisted workflows | Build on top of reliable data discovery and infrastructure

Putting AI third didn't mean ignoring it. It meant being more deliberate about what we could realistically deliver and what would make the experience useful.

I wanted to make sure we were solving the problems that prevented people from trusting and using the product every day, while still exploring what the next generation of data tools could look like.

## 04 — Making the product better in the meantime
TOC: Making it better in the meantime

> From user interviews to working prototypes.

I also knew that prioritizing foundational work couldn't mean spending the entire summer fixing invisible problems.

The people being migrated needed a reason to use ADP Studio now.

There was no designer on the team, so I took on the design work myself. I redesigned 7+ workflows in Figma and built interactive prototypes in Claude Code, allowing users to try actual interactions rather than react to static mockups.

I also put together a 12-component design system to keep the prototypes consistent and make the eventual engineering handoff easier.

A lot of the changes were about making the editor feel more natural.

### 1. Reorganizing the workspace

The original interface gave almost every action similar visual weight. I reorganized it around the actual workflow: writing a query, running it, and understanding the results. Less frequently used functionality could move out of the way.

### 2. Supporting the way analysts actually work

I explored ways to give analysts more room to work, including multiple windows and better support for people managing dozens of projects and queries simultaneously.

### 3. Working directly with query results

Analysts don't just look at a table and move on. They sort, aggregate, investigate unusual values, and go back to the underlying rows to understand what happened. I wanted more of that interaction to happen directly in the editor.

Before handing anything to engineering, I dogfooded more than 12 prototypes. That helped me catch 20+ issues before implementation and reduced the time from concept to validation by approximately 40%.

This was probably my favourite part of the job.

I could hear someone describe a frustrating workflow in an interview and have something interactive to show them later that afternoon.

Building with Claude Code made it much easier to test ideas early, get feedback, and iterate without waiting for a full engineering cycle.

## 05 — Exploring AI without pretending it was ready
TOC: Exploring AI

Putting AI lower on the roadmap didn't mean I stopped exploring it.

I spent time looking at what users actually wanted from an AI-assisted SQL experience, and where our existing infrastructure would struggle.

A few examples stood out:

| Concept | What users wanted | What I found
| Inline SQL completion | A Cursor-like experience that could complete queries while typing | Our model was fast enough for a chat response, but not fast enough to keep up between keystrokes
| Accept/reject AI edits | More control over individual AI-generated changes | When the model reformatted an entire query, the resulting diff was full of noise
| Conversational data discovery | Ask the assistant which table to use and why | The experience was only as good as the table descriptions it searched

I wanted to evaluate these ideas with something more objective than whether a demo looked impressive.

So I built a benchmarking framework for our LLM and MCP features, covering more than 20 representative workflows.

We evaluated:

- Accuracy: Did the model produce the right answer?
- Latency: How long did it take?
- Task completion: Could users actually accomplish what they intended?
- Trustworthiness: Could users reasonably rely on the output?

The goal was to understand not just whether the model could produce an answer, but whether someone could actually use that answer to complete their work.

I also started thinking about how AI should fit into the editor itself. I wasn't particularly interested in adding another chatbot to the side of an existing interface. I wanted to understand what the whole experience might look like if conversation became a central way of interacting with data.

That thinking would eventually lead to a much bigger project.

## 06 — Thinking beyond the SQL editor
TOC: Beyond the SQL editor

> What if people didn't need to write SQL at all?

Later in the summer, I was asked to step back and write a thesis for where ADP Studio should go.

One idea from leadership stuck with me: what if, eventually, people no longer needed to write SQL at all?

I had already been seeing people use MCPs to interact with their data through tools like Cursor. They could ask questions, generate queries, explore results, and iterate through a conversation.

It made me reconsider what we were actually building.

Rather than bolting a chatbot onto a SQL editor, I started envisioning an agentic workspace designed around the entire data workflow.

You could ask a question, guide an agent through the analysis, run and inspect queries, manipulate results, and build visualizations. The SQL would still be there for anyone who wanted to inspect or edit it, but it wouldn't necessarily be the starting point.

The important part was that the experience needed to support the full workflow, not just generate SQL.

I brought this vision to my director, who saw an opportunity to extend the idea beyond ADP Studio and into the wider Data Portal.

That led to a hackathon-style initiative nicknamed the Avengers, bringing together 10 engineering teams to build toward a shared experience.

It was exciting to see an idea that started with individual user interviews turn into something involving so many different engineering teams.

But it also introduced a completely different challenge.

## 07 — Building with AI changes how fast you can build. Not how fast you can align.
TOC: Building fast vs. aligning

Working with Claude Code had made prototyping dramatically faster. I could turn an idea into something interactive without waiting for a full engineering cycle.

But as the number of people involved grew, I noticed a different problem.

Building the prototype wasn't necessarily the hard part anymore. Getting everyone to agree on what we were building was.

A working prototype could show an interaction, but it didn't automatically explain the user story, the requirements, the edge cases, or the decisions behind it.

Engineering teams could look at the same prototype and walk away with different interpretations. And when ten teams are working on different pieces of the same experience, those misunderstandings compound quickly.

I started thinking about how to make the prototype itself part of the specification.

### Introducing Spec Mode

I built Spec Mode, an experience that placed the working prototype alongside the information engineering teams needed to implement it:

- User stories
- Product requirements
- Previously collected feedback
- An interactive, step-by-step walkthrough of the experience

The prototype and its corresponding specification lived side by side, rather than being scattered across separate documents, links, and conversations.

Instead of sending engineers a Figma link, a separate requirements document, and several Slack conversations, I wanted to give them one place where the experience and the reasoning behind it lived together.

It was a small attempt to solve a problem I was seeing more and more often:

> AI had made it much easier to build things quickly, but it hadn't made it easier for teams to build the same thing.

## 08 — What came out of the summer
TOC: What came out of the summer

The work grew considerably beyond the original migration. What started as improving an internal SQL editor evolved into product strategy, usability redesign, AI benchmarking, cross-team coordination, and a vision for a much broader data experience.

A few things I worked on:

| Area | Work
| Product strategy | Reprioritized the roadmap around user workflows, metadata, usability, and AI readiness
| User research | Investigated migration friction and mapped how analysts worked with query results
| Design & prototyping | Redesigned 7+ workflows, created a 12-component design system, and built 12+ interactive prototypes
| Validation | Caught 20+ issues before engineering implementation and reduced concept-to-validation time by approximately 40%
| AI benchmarking | Built an evaluation framework covering 20+ representative LLM and MCP workflows
| Product vision | Developed the thesis for an agentic data workspace that helped inform the wider Data Portal initiative
| Spec Mode | Built a prototype-driven specification experience to improve alignment across engineering teams
| Documentation | Created six handoff documents to preserve product context and decisions for the next PM

I also want to distinguish between the work I owned and the work delivered by the broader team.

A lot of what made the summer successful was collaborative. Engineering built and maintained the underlying product, Security and Legal contributed to governance decisions, and the metadata teams owned the infrastructure that supported classification and discovery.

My contribution was often in connecting those pieces: understanding the user problem, identifying what was underneath it, figuring out who needed to be involved, and turning that into something the team could act on.

## 09 — What I took away
TOC: What I took away

Looking back, the most interesting part of the internship wasn't any individual feature. It was how often the problem I started with turned out to be a symptom of something else.

Adoption looked like a feature parity problem. After talking to users, I realized it was really about the way analysts worked and the habits they'd built around their tools.

Export looked like a security and policy problem. After mapping the workflow, I realized it was about what happened to data after someone finished querying it.

AI quality looked like a model problem. After investigating how the assistant found tables, I realized it was largely a metadata problem.

I think that's something I'll carry into future product work: I'm much less interested in taking a request at face value than I am in understanding why someone is asking for it in the first place.

### A few things I learned about building enterprise AI

### 1. The model is only one part of the product.

In enterprise AI, the bottleneck usually isn't just the model. It's the systems around it: metadata, permissions, governed access, and whether anyone has documented what a table actually means.

Our assistant struggled to identify the right tables partly because the descriptions underneath it were incomplete. A better model alone wouldn't have fixed that.

### 2. Understanding the organization is part of understanding the architecture.

I didn't own every system I needed to change. Sometimes the hardest part was figuring out which team owned a particular piece of infrastructure, why a constraint existed, or who needed to be involved in a decision.

Being the only PM meant I couldn't rely on someone else to fill in those gaps. I had to learn the architecture, ask questions, dig through Slack, and talk to people who understood the system far better than I did.

### 3. AI makes building faster, but product judgment still matters.

I used AI extensively to get up to speed on unfamiliar parts of the stack. I'd have it quiz me on the architecture until I could hold my own in engineering conversations.

It also made it much easier to go from an idea to an interactive prototype.

But it couldn't tell me how Autodesk's classification system worked, which team owned a particular piece of infrastructure, or why a seemingly arbitrary constraint existed.

That required actually understanding the people and systems behind the product.

If there's one thing I'm proudest of, it's that I kept following problems beyond their original scope.

The export problem and the AI problem initially had nothing to do with each other. It took a lot of conversations and digging to realize they were both pointing to the same thing.

That ended up changing how I thought about the entire product.
