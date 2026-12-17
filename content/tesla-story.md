---
title: Tesla popup case study
---
<!--
The Tesla popup on the homepage (#tesla). Edit the words here; components/site/CaseStory.tsx draws them.

## label | title | side nav name      a section (leave a part empty to skip it)
### text                              a subheading          #### text   a quiet grey label
*a whole line in italics*             the larger serif italic line
> text                                a sticky note
1. [ Name ] text                      a numbered card
= Name | text                         one step in the arrow diagram
+ Title | text                        a dropdown
![what it shows](/file)               an image; put several on one line to make a row
!video /file.mp4 /poster.webp | what it shows
!demo name                            an animated demo; its words are the "- key: text" lines under it
<- 40% text                           a margin note for the picture above, 40% of the way down it
^ text                                a note under the picture above
**bold**  `code`  [text](#card-id)    card-id opens that card's popup
-->
# Building the UX powering Tesla’s Gigafactory tooling
Role: Frontend Engineering Intern
Timeline: May – August 2025
Scope: Factory ML applications · Video interfaces · Reusable frontend systems
Goal: Make factory-camera insights actionable through intuitive, interactive workflows

> A few of my images are a little blurry because I forgot to download my original intern presentation, but I did get permission to share the content!

![Photo of my presentation slide: safety results as clips, with one open in a Result Details window](/work/tesla/presentation.webp)

## Overview | What is Tesla Vision? | What is Tesla Vision?

An internal platform supporting vehicle manufacturing across Tesla’s factories in Fremont, Austin, Shanghai and Berlin. It turns camera data and machine learning into **insight on safety, quality and operations**.

1. [ Build ] Label data and configure detectors
2. [ Detect ] ML models flag safety events, quality issues and abnormalities
3. [ Monitor ] Live views and dashboards across factory operations
4. [ Observe ] Track error rates, precision, recall and system health

Used by ML engineers, platform administrators and factory operators.

## My role | Turning Tesla Vision’s capabilities into usable interfaces | My role

I worked on factory-facing software across Tesla Vision, building interfaces for reviewing **ML detections**, investigating **vehicle footage** and managing **data connections**. Working on **data tooling** helped me develop an eye for **clarity, reusability and performance**, and taught me UX principles around hierarchy, states and context.

Previously: Explored consumer-facing UI at Intuit focused on visual polish, A/B tests & designing for delight. [Read the Intuit case study →](#intuit)

> Note: I worked @Tesla mid 2025 before the rise of enterprise Cursor and Claude.
> At the time, my only agentic capability was an internal chatbot, and limited use of ChatGPT

## | Some fun frontend challenges I worked on |

At Tesla, interns were **treated like full-time employees**, hence I worked off the team’s backlog instead of independently on an intern project. My work spanned building components, entire screens and workflows and fixing UX bugs.

I’ve showcased a few below!

## 01 | New Capability: Bringing ML detections onto video | ML detections on video

I built a **video playback component** adding it to Tesla’s internal design system, to extend the platform from photo to also video data as our ML use cases expanded.

As part of this initiative, I extended Drawing Studio, our internal existing image annotation tool, to support **ML-generated bounding boxes over video**.

### Extending Drawing Studio to video

The existing detection API returned bounding-box coordinates and thumbnail imagery, supporting image-based review. Extending this to video introduced new constraints around **authenticated streaming, playback, timestamp synchronization and rendering.**

### Utilizing External Libraries

Before writing code, I **compared React Player, Video.js, Shaka and HLS.js**, working through their documentation to understand their capabilities, limitations and suitability for our use cases. I also explored Drawing Studio’s existing codebase to identify what I could reuse or extend.

### Getting the pieces to work together

Each library handled different parts of the experience. I had to **bridge the gaps between them**, particularly around authentication, playback, overlays and fullscreen.

= Transport | Protected HLS streams with authentication on individual requests.
= Player | Playback controls, fullscreen and component state.
= Bounding boxes | Detections matched to video timestamps and scaled to the rendered player.

### Making the bounding boxes line up

Each detection came with a timestamp and bounding-box coordinates relative to the original video dimensions. The player, however, could render at a completely different size. I matched detections to the corresponding moment in the footage, then calculated the **coordinate transformations** needed to translate their original positions to the rendered player dimensions. This kept multiple bounding boxes accurately aligned as the video played, resized or entered fullscreen.

### Turning detections into workflows

With the video component and annotation capabilities in place, I built **various workflow screens** for use cases including vehicle speeding and collision detection.

!demo results
- about: Animated mockup. A grid of incident clips refreshes, one is selected, and a Result Details window opens with the video playing, a bounding box following the vehicle, and a tooltip with more information.
- play: Play
- pause: Pause
- step 1: Grid refreshes
- step 2: Select a clip
- step 3: Video and boxes play
- step 4: Hover for more info
- page: VLM Artifacts
- refreshing: Refreshing
- window: Result Details
- date: Jul 29, 2025
- clip 1: 16:11:07 | Vehicle-Person Proximity Violations
- clip 2: 16:11:07 | Trips, Slips, and Falls
- clip 3: 16:10:54 | Trips, Slips, and Falls
- clip 4: 16:10:54 | Use of Equipment Without PPE
- clip 5: 16:10:40 | Trips, Slips, and Falls
- clip 6: 16:10:33 | Trips, Slips, and Falls
- clip 7: 16:09:58 | Trips, Slips, and Falls
- clip 8: 16:09:43 | Trips, Slips, and Falls
- category: Category:
- summary: Summary:
- summary text: A vehicle entered the monitored area and kept moving toward the crossing.
- tip title: Why it was flagged
- tip: A vehicle moved through a shared area where people walk.
<- 12% recreated! Workflow loads and auto-refreshes review grid with incident thumbnails. On select, modal opens with video, bounding boxes and details.

#### Some Tech Implementation Details

+ Authenticated streaming | Protected API streams wouldn’t play in external libraries because our internal environment automatically injected authentication credentials (a major source of confusion during testing!). After troubleshooting the request flow and exploring alternatives like cookies and token injection, I chose HLS.js with react-hls-player to customize authentication headers on individual requests.
+ Fullscreen overlays | Native fullscreen excluded bounding boxes and tooltips, so I built a custom fullscreen container to manage overlay layering, z-index and component state. I also used memoization and state management to handle API refreshes without restarting playback, pausing the video or closing the modal.

## 02 | Designing reusable systems without bloat | Reusable systems

*The nature of building configuration, data and filtering capabilities for this ML platform was that much of the UX resulted in duplicated code. The challenge was building shared infrastructure without losing the flexibility each use case needed.*

Many of the workflows I worked on had similar interfaces but handled and showed different data. Vehicle collision and speeding detections, for example, shared a review experience but returned different payloads and required different information on screen. I had to think carefully about **what could be reused without forcing every workflow into the same structure**.

A good example was a ticket that simply said: **“Create Add/Delete Functionality to the Connection page.”** That was the entire requirement. (we operated quite lean...)

Much of my work at Tesla mirrored this working style.

Working on internal tools meant I could be given **ownership making my own decisions** about form state, saved credentials, user behaviour, toast messaging and how users should manage multiple connections.

![Connections page with one card for each type: MFS, FX, WARP, NATS and Kafka, each showing different fields](/work/tesla/connections-grid.webp)

Connections like MFS, WARP, NATS and Kafka shared the same general interface, but each had its own configuration requirements.

**Same interface, different configurations.**

- MFS: host
- WARP: host, client ID and token endpoint
- NATS: servers, username and TLS settings
- Kafka: servers and SSL settings

Rather than building separate forms, I used **TypeScript discriminated unions** to give each connection type its own schema while reusing the common UI.

![Add new connection form with name and host fields](/work/tesla/connection-form.webp)

```
// Simplified
type Connection =
  | { type: 'MFS'; host: string }
  | { type: 'WARP'; host: string; client_id: string; token_endpoint: string }
  | { type: 'NATS'; servers: string[]; username: string; tls_enabled: boolean }
  | { type: 'Kafka'; servers: string[]; ssl_enabled: boolean }
```

This shared structure also allowed me to extend the initial creation flow to **support editing without introducing a separate form**. Both actions used the same interface and submission logic. Since the selected connection determined the API payload, I designed the flow around **one active form at a time**, keeping selection, form state and payload generation in sync.

#### Some Tech Implementation Details

+ 01 / Bridging API and form data | The API returned `token_secret_id` but expected `token` when saving. I created separate TypeScript types and adapter functions to translate between API responses, editable form values and save payloads, keeping backend-specific logic out of the UI.
+ 02 / Managing the full form lifecycle | I separated initial values from edited state, handled defaults and validation, and disabled saving while requests were pending. I also tested combinations beyond the happy path, including switching connection types, cancelling edits and repeated submissions.
+ 03 / Handling saved credentials | Saved secrets couldn’t be returned to the form like ordinary fields. I used encrypted secret references and configured-status indicators so users could see which credentials were saved without exposing their values. The edit flow also distinguished between keeping an existing secret and replacing it.
+ 04 / Normalizing different detection schemas | Collision, speeding and other detection results each had different payload structures. I built schema adapters to normalize them into a shared format, so the same cards, modals and bounding-box overlays could support different detection types.
+ 05 / Reusing validation across forms | Some validation depended on multiple fields. For example, the end time had to be checked against the start time. I moved this cross-field validation into a shared utility rather than duplicating the rule across forms.

## 03 | Designing the details | Designing the details

Much of my work at Tesla also involved UX bugs, interaction issues and refinements across existing workflows.

Since **one designer supported five engineering teams**, I often had to **own interface design alongside implementation** and think through user intent, information hierarchy, layouts and interactions.

*Because the screens were relatively minimal, you learn to appreciate how the small details are what make a tool feel intuitive, and trustworthy.*

Some components I worked on included, but not limited to:

- Tables and action menus
- Image filters and tooltips
- Skeleton loaders
- Toast notifications and status indicators
- Form validation and disabled states

![Full project table with progress bars and one row’s action menu open; owner names and dates are hidden](/work/tesla/table-full-hidden.webp)

!video /work/tesla/menu-bug.mp4 /work/tesla/menu-bug-poster.webp | Screen recording of the bug: the table rows scroll while the open action menu stays in place
<- 13% this menu used to come loose from its row when you scrolled. I traced it to conflicting stacking contexts due to it being displayed separately from the table scroll ,and fixed the layering

!demo skeleton
- about: Animated mockup. The image sidebar is dragged wider, the number and size of the placeholder images adjust to fill it.
- play: Play
- pause: Pause
- step 1: One column
- step 2: Drag it wider
- panel: Images
- total: Total: 12
- node 1: T
- node 2: Detector
- tag: recreated
<- 16% Created skeleton loaders for images. Ensured that left side bar would dynamically fill in terms of number of placeholder images, and size.

![Message reading Connection saved successfully](/work/tesla/state-saved.webp) ![Empty connection form with a faded Save button](/work/tesla/state-empty.webp)

## | What I took away | What I took away

Looking back, two years later, I’m especially appreciative of **how much ownership I was given**.

It pushed me to make **reusability and scalability core principles** of how I approached frontend engineering, and learn to navigate technical documentation.

Implementing UX by hand over prompt *forced* *me* to think critically about the **smallest user interactions**, learn common design patterns, and appreciate the thoughtfulness behind the intricate behaviours of buttons, toasts to pop-ups, modals on scroll.

Since AI has made building faster, but paying attention to details harder, I’m grateful I was able to work alongside Tesla’s strong engineers to develop my **UX instincts and engineering judgment**. At my PM internship at Autodesk, my manager often praised the clarity and intuitiveness of my mockups!

(My PM manager @Autodesk often praised my product mocks for this!)

- [Read more: Intuit](#intuit) — More frontend, but this time on a consumer-facing platform with a focus on cross-functionally and “building delight”
- [Read more: Hack Western](#hack-western) — Leading a dev team to building 6+ Hackathon tools (Live-site, Hacker Portal, Sponsor Portal, etc) for 500+ users and 56K+ site visits, in an AI-first world.
- [Read more: Autodesk](#autodesk-eng) — Full-stack Engineering, learning to work across APIs, services and platform infrastructure, but now supercharged by Claude :)
