---
title: Hack Western case study (sponsor dashboard)
updated: 2026-12-05
---

<!--
The /work/hack-western write-up. Same format as content/autodesk-case-study.md (see the comment at its top).
Sources: hackwestern repo origin/main (docs/decisions.md, PRs #1208 #1215 #1223 #1227 #1228 #1230, vercel.json, tests),
and the "Spon Team RUN OF SHOW" sheet tabs Sponsor Day-Of, Coffee Chat Invites and Sponsor Judging (read 2026-12-05).
Gaps for Jazz:
- TODO(Jazz): 43 accepted chats is the Coffee Chat Invites mirror as of Sat Nov 21, 8:41 PM. Confirm it's the final count
  (and add Sunday chats if any). /internal/wrapped may have the final number.
- TODO(Jazz): a sponsor, organizer or hacker quote for the Outcome section. None is in the repo or the sheet.
- TODO(Jazz): what the spon team did last year (before), and any time saved. Not written anywhere I could find.
- TODO(Jazz): screenshots (portal Home, coffee board, judging board) to place under the sections.
-->

Eyebrow: Hack Western 13 · Sponsor dashboard · 2026
# Building the sponsor weekend in six days
Dek: How I designed and built the sponsor portal, coffee chats, judging tools and organizer views for Hack Western 13, then ran them live.
Meta: November 2026 · Hack Western · Design and engineering

## Overview
TOC: Context

Hack Western is a student hackathon at Western University. Sponsors pay to be there, and what they're paying for is time with hackers. Booth conversations, coffee chats with recruiters, and judging their own prize tracks.

For HW13 all of that ran through one Google Sheet, a lot of Slack messages, and the sponsorship team's memory. 15 sponsors were coming. 11 in person and 4 digital, each with its own tier, chatting hours, rooms and HW lead.

I designed and built the sponsor dashboard on my own. Sponsor judging sat on top of a teammate's judging system, and I added the sponsor side, the tour and the organizer judging board. My first commit was Saturday, November 14. The event started Friday, November 20.

So I had six days to give four kinds of people a tool they'd use once, under pressure, with no training. It had to work the first time.

## Who is this actually for?
TOC: Users

The first thing I wrote down was who opens this and what they need in the first ten seconds. There were four answers, and they barely overlap.

| Who | Where they are | What they need |
| Sponsor reps | Their booth, usually on a phone | Their rooms, their next chat, who to text for help |
| HW leads (sponsor team) | Walking between booths | Their sponsors only, and a ping when something changes |
| Organizers | The ops room | What's on now, what's next, what's late |
| Hackers | Slack | An invite they can accept in one tap |

> Every screen had to answer one question for one person.

That's why sponsors get a link with no login. They open it on their phone and see only their own booth, rooms and schedule. They never see the sheet. Hackers don't get a dashboard. Invites come to them as a Slack DM, and the live site has a coffee chats tab for the rest.

## Where should the truth live?
TOC: Architecture

The sponsorship team already ran the weekend out of the Spon Team run of show sheet. Tiers, booth spots, HW contacts, digital vs in person. I didn't want to take that away from them two days before the event.

But coffee chats are different. A hacker accepts or declines, a rep gets double booked, a room fills up. That's state with rules, and a spreadsheet doesn't enforce rules.

### Option 1: two-way sync between the sheet and the database
Rejected. With six days and about 72 chats planned, conflicting edits were a real risk, and an edit in the sheet could skip the room and double booking checks.

### Option 2: move everything into the app
Rejected. Organizers already worked in the sheet, and teaching a new tool to the whole team that week cost more than it saved.

### Solution: split by who owns the data
The sheet stays the source of truth for setup, and the app only reads it. Anything a person does at the event (bookings, answers, scores) lives in Postgres. The app writes it back to locked, read-only tabs in the sheet so the team can still see everything in one place.

| System | Owns | Talks to |
| Google Sheet | Sponsors, tiers, rooms, HW contacts | Read by the app every minute at most |
| Postgres (Drizzle) | Chats, invites, shortlists, scores | Mirrored back to the sheet on change |
| Slack | Hacker invites, HW lead pings, reminders | Accept and decline buttons call back into the app |
| Vercel cron | Ping bots, every minute | Checks Slack's own queue so nothing sends twice |
| Email | Fallback only | Used when Slack can't find the hacker |

## How do you meet people where they already are?
TOC: Design choices

Most of the design work was taking steps out.

A rep offers a coffee chat by scanning the hacker's badge. That's it. During the event hackers live in Slack, so the invite goes there as a DM with Accept and Decline buttons. One notification per offer, and email only if Slack can't reach them.

Reminders are queued inside Slack with scheduled messages when the chat is booked. If the site goes idle or a cron run is slow, Slack still delivers on time.

Chat times went through a few versions. In the end a teammate's spec won: fixed one hour sessions. The scheduler that places reps into rooms is a simple greedy pass with fallbacks. The problem is tiny (about 20 reps, 6 sessions, 8 rooms), so it runs instantly and it's easy to test.

> I picked the boring solution every time the problem was small enough to allow it.

Same with live updates. Websockets were more to build and run the day before the event, for no visible gain at around 10 sponsors. The pages poll.

## How do you build fast without breaking the live event?
TOC: Method

Six days is not much time, and the sheet the team was using all week was live. So I set up a few rules before writing much code.

### Mock first
Every new screen was mocked in HTML and approved before I built it. That's 58 mock folders. The sponsor portal follows one of them exactly, and the organizer coffee board was on version 12 when it shipped.

### Write every decision down
I kept a decision log with the date, the choice, why, and what I rejected. It reached about 148 entries in 8 days. When something changed at 2 AM, I could see why it was the way it was.

### Never write to the live sheet by accident
A dev server or a test with a copied env file could have written to the real sheet. So every sheet write goes through one guard. It's only on in production, it's always off in tests, and stale mirror runs stop on their own.

### Rehearse the weekend before it happens
A demo switcher shifts the clock to Friday, Saturday or Sunday, loads scenario data, and never calls Google. We walked through the whole weekend before anyone showed up.

The sponsor, Slack and sheet code ended up with about 1,300 test cases (some written by teammates). The main pull request merged Friday morning. Two more went out that afternoon and evening.

## What I cut
TOC: Cuts

### Tracked help requests
I built sponsor help requests that organizers could claim in Slack. It was too confusing. Organizers only needed to glance at what's on and what's next. Help became "text your HW lead," with one organizer as the emergency contact.

### An off-the-shelf product tour
Tour libraries fought with our dialogs, and screenshots or videos would go stale as the UI changed that week. I built a small tour that runs over the real screens, and it works on phones.

### Task ping tracking
Same reason as help requests. It added a layer nobody would look at during the event.

## What broke during the weekend?
TOC: Live event

Live events don't wait for a fix, so each one had to be small and safe.

| What happened | What I changed |
| Ping bots ran on a laptop and died twice on Friday | Moved them to a Vercel cron that steps from off to dry run to live, plus a ping log page to check bot health |
| About 1 in 3 page loads failed | Google's per minute read limit. All reads now share one cached copy and keep the last good one if Google says no |
| Organizer edits flipped back to the old value | Server instances had stale caches. Writes now update the cache, and the browser holds your own edit for 90 seconds |
| Friday said "Arrived 9 of 15" | Digital sponsors were being counted. In person vs digital now comes from the sheet, so no code change when a sponsor switches |
| Sponsors without coffee chats got stuck in setup | Added a clean opt out. If Google fails, chats stay visible: a paying sponsor's chats should never disappear because of a hiccup |
| Late sponsor edits moved chats after invites went out | Setup locks after submit, and sending invites locks the chats on the server too |
| Hackers and reps were late to chats in the business school building | Those chats get a 30 minute reminder instead of 15, with a walking note |

The deadline for sponsor availability moved three times. The judging rules changed on Sunday morning. Rooms changed too. Because the sheet owned setup, most of those were a cell edit, not a deploy.

## Outcome
TOC: Outcome

The 11 in person sponsors each ran their weekend from a portal link. The team handled the 4 digital sponsors from the organizer side.

On Saturday, 11 reps from 4 sponsors held 43 coffee chats that hackers accepted through Slack.

On Sunday, 4 sponsors sent judging shortlists of 37 teams in about 15 minutes, between 9:36 and 9:51 AM. The app scheduled every presentation into 6 minute slots and messaged the teams their time and room.

<!-- TODO(Jazz): add a feedback quote here, and one line on what the spon team did before this. -->

## Reflection
TOC: Reflection

### Put the truth where people already work
The best decision was not fighting the sheet. Organizers kept editing what they knew, and the app handled the parts that needed rules. Most of the weekend's changes never needed me.

### A live event is a different kind of user
Nobody reads instructions at a booth. Every screen got one job, every message came to where people already were, and I rehearsed the whole weekend before it started. Next time I'd plan for the changes I didn't predict from day one, because there were a lot of them.
