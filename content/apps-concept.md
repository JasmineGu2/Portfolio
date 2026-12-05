---
title: Apps and badges concept (mocks/apps-v1..v3)
updated: 2026-12-05
---

<!--
Copy for the "apps and badges" home concept (Jazz, 2026-12-05): work gave her the badges (competencies), and side projects
are the tools she built with them. Read by mocks/apps-v1, apps-v2 and apps-v3. Draft: Jazz hasn't approved the wording yet.
Sources: Thesis = Jazz's own words in chat (2026-12-05). Badges = the Scope lines in content/case-overviews.md and the
cards in content/home-prose.md. Apps = content/tools-created.md, content/hack-western-case-study.md and the /ask page.
Format:
- `# Thesis`, `# Sub`: plain lines.
- `# Badges`: one `## id` per place she earned badges. `Place:`, `Role:`, `When:`, `Link:`, then `- ` lines, one badge each.
- `# Apps`: one `## id` per tool. `Name:`, `Does:` (one line), `Problem:`, `Built with:` (comma list), `Uses:` (badge
  texts it leans on, comma list, must match a badge line), `Link:`, `Image:` (public/ path), `Status:`.
TODO(Jazz): "AI Job App" and "Chatbot" from chat. Is AI Job App the job scraping bot or something else (the email sender
bot? the eye-tracking interview app?) and is Chatbot the Ask Jazz page? Both are guessed below and marked Status: check.
TODO(Jazz): the Uses lines are my reading of which skills each tool leans on. Confirm or change.
-->

# Thesis

I love playing around with tech. It's all about building tools.

# Sub

Work gave me the badges. Side projects are the tools I built with them.

# Badges

## tesla
Place: Tesla
Role: Frontend Engineering Intern
When: Summer 2025
Link: /work/tesla
- Operator-facing ML software
- Video data infrastructure for ML inference
- Design system components
- React and TypeScript

## autodesk
Place: Autodesk
Role: Technical Platform Product Manager Intern
When: May to August 2026
Link: /work/autodesk
- Product strategy and roadmap
- User research, design and prototyping
- AI benchmarking

## autodesk-eng
Place: Autodesk Fusion
Role: Full-Stack Engineering Intern
When: January to May 2026
Link: /work/autodesk-eng
- Platform for 4.6M+ users
- Backend services in Java and C++
- DynamoDB and Redis data workflows

## hack-western
Place: Hack Western
Role: Product and Engineering Lead
When: 2023 to 2026
Link: /work/hack-western
- Live site for 2,000 students
- Live event systems
- Google Sheets, Slack and cron integrations

## intuit
Place: Intuit
Role: Frontend Engineer Intern
When: Summer 2024
Link: /work/intuit
- A/B tested onboarding UI

## stealth-startup
Place: Stealth startup
Role: Full-Stack Engineer Intern
When: September to December 2023
Link: /work/stealth-startup
- Discovery to MVP
- Auth, database and Stripe payments

## omers
Place: OMERS
Role: Solutions Engineer, ServiceNow
When: Summer 2023
Link: /work/omers
- Enterprise workflow automation

## metaverse
Place: Metaverse Group
Role: Developer and Data Analyst Intern
When: 2022 to 2023
Link: /work/metaverse
- Python and Selenium scraping

# Apps

## spon-dashboard
Name: Spon Dashboard
Does: Ran Hack Western 13's sponsor weekend: portal, coffee chats, judging and organizer views
Problem: 15 sponsors ran through one Google Sheet, a lot of Slack messages and the team's memory
Built with: Next.js, Postgres, Google Sheets, Slack, Vercel cron
Uses: Live event systems, Google Sheets, Slack and cron integrations, React and TypeScript, Product strategy and roadmap
Link: /work/hack-western
Image: /work/hack-western.png
Status: shipped

## job-bot
Name: Job Bot
Does: Sends new jobs and startups to my Telegram
Problem: Checking job sites by hand took too long
Built with: Claude routine, Telegram bot, Simplify
Uses: Python and Selenium scraping
Link: /play
Image: /about/tools-created/job-bot.webp
Status: check

## ask-jazz
Name: Ask Jazz
Does: A chatbot on this site that answers questions about my work
Problem: TODO(Jazz)
Built with: Next.js
Uses: React and TypeScript
Link: /ask
Status: check

## deep-work
Name: Deep Work
Does: Opens my whole work setup with one shortcut
Problem: Getting ready to work meant opening the same apps one by one every morning
Built with: Apple Shortcuts, Notion, LinkedIn, Foqos
Uses: Enterprise workflow automation
Link: /play
Image: /about/tools-created/workspace-shortcut.webp
Status: shipped

## nfc-walk
Name: NFC Walk
Does: Blocks my apps until I tap an NFC chip outside, so I go for a walk every day
Problem: Doomscrolling
Built with: NFC tag, Foqos
Link: /play
Status: shipped

## tailscale
Name: Remote PC
Does: Lets my PC do the heavy work for my MacBook Air
Problem: My MacBook Air overheats when I push it
Built with: Tailscale, SSH
Link: /play
Status: shipped

# Labels

Badges: Badges I earned at work
Apps: Tools I built with them
Uses: Uses
Built with: Built with
Problem: Problem
Open: Read the story
Earned at: Earned at
Status shipped: Shipped
Status check: Draft
