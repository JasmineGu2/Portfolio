"""Builds the narrative-v1 mock pages from the copy in docs/case-studies-tight.md.
Run: python3 mocks/narrative-v1/build.py  (writes index.html and one page per case study next to this file)
Text in [square brackets] becomes a highlighted placeholder."""
import html, json, re
from pathlib import Path

OUT = Path(__file__).parent
BASE = 'https://www.jasminegu.com'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500&family=Geist+Mono:wght@400;500&family=Geist:wght@400;500&'
         'family=Libre+Baskerville&family=Mrs+Saint+Delafield&display=swap" rel="stylesheet">')
PERSON = {"@type": "Person", "@id": f"{BASE}/#person", "name": "Jasmine Gu"}


def t(s):
    """Escape, then turn [placeholders] into marks and **x** into bold."""
    s = html.escape(s, quote=False)
    s = re.sub(r'\[([^\]]+)\]', r'<mark>[\1]</mark>', s)
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)


def head(title, desc, path, og_type, ld):
    url = BASE + path
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="claude:search" content="A mockup of a personal portfolio for a software engineer, in a quiet editorial style: serif headings, grey text, grey callout boxes and framed placeholders for images. Pages are a homepage and case studies with impact numbers, a table of contents and soft fade-ins, dark by default.">
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="Jasmine Gu">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
{FONTS}
<link rel="stylesheet" href="style.css">
</head>
<body>
'''


def bar(crumb=None):
    left = (f'<a class="crumb" href="index.html">← Work <span>/ {html.escape(crumb)}</span></a>' if crumb
            else '<span class="crumb"></span>')
    return f'<header class="bar">{left}<button class="tgl" id="tgl" type="button" aria-label="Switch to light mode">☀</button></header>\n'


def fig(tag, note, hand=None, short=False):
    h = f'<p class="hand">{t(hand)}</p>' if hand else ''
    return (f'<figure class="rv{" short" if short else ""}"><div class="ph" role="img" aria-label="Placeholder: {html.escape(note)}">'
            f'<span class="tag">{html.escape(tag)}</span></div><figcaption>Visual: {t(note)}</figcaption>{h}</figure>')


CASES = [
    dict(
        slug='tesla', name='Tesla', year='2025', path='/work/tesla-factory-ml-tools',
        seo='Tesla factory ML inspection tools case study, Jasmine Gu',
        desc='React and TypeScript tools used in four Tesla factories to review ML camera results. About 40% faster time-to-insight and 20% faster page loads.',
        title='Building reusable factory software',
        sub="Frontend for the ML systems that watch Tesla's factory cameras.",
        meta=[('Role', ['Frontend Engineering Intern']), ('Timeline', ['May to August 2025']),
              ('Scope', ['ML factory software', 'Video tooling', 'Design system']), ('Stack', ['React', 'TypeScript'])],
        goal='Turn factory-camera inference into workflows operators can act on.',
        hero=('hero · investigation view', 'the video investigation view with mock data: footage on the left, detections updating on the right.'),
        impact=[('~40%', 'faster time-to-insight for operations teams'), ('~20%', 'faster page loads'),
                ('10+', 'production components reused across workflows'), ('4', 'factories: Shanghai, Fremont, Austin, Berlin')],
        overview_claim='One investigation loop, three kinds of user.',
        overview="Tesla runs ML models on footage from its factory cameras. Operators, ML engineers and technicians use the results to investigate what's happening on the line. I built the frontend that turns those detections into one loop they can act on: review → filter → inspect → act → go back without losing context.",
        overview_fig=('the loop', 'the investigation loop as five steps, with a screenshot (mock data) under each.', 'five steps, one screen, no lost context'),
        built=[('Live charts and tables', "Update in real time without moving what you're looking at."),
               ('Video investigation view', 'Keeps footage in sync with detection data.'),
               ('Protected video streaming', 'Authentication and custom headers, built with the backend team.'),
               ('Faster loading', 'Lazy loading, parallel fetching, skeletons and memoization.'),
               ('Reusable component library', 'Tables, filters, charts and investigation patterns.')],
        hl='Live updates kept resetting the video',
        problem='Video and detection data lived in one piece of state. Every metadata update could remount the player, so an operator mid-investigation lost their place.',
        fig_before=('before', 'a detection update arrives and the player jumps back to 0:00.', 'every update = back to the start'),
        decision=('One shared state', 'video state and metadata state that update independently'),
        result='Detections keep streaming in beside the video while it keeps playing. A small change that decided whether someone could finish an investigation.',
        fig_after=('after', 'the video keeps playing while the side panel updates.', None),
        learned=[('Architecture is user experience.', 'Splitting two pieces of state decided whether someone kept their place.'),
                 ('Performance is a product problem.', 'A faster page matters because someone gets their answer sooner.')],
    ),
    dict(
        slug='autodesk', name='Autodesk', year='2026', path='/work/autodesk-adp-studio',
        seo='Autodesk SQL editor migration case study, Jasmine Gu',
        desc='How I helped about 360 Autodesk analysts move from PopSQL to ADP Studio: user research, roadmap, workflow redesign and an LLM and MCP evaluation framework.',
        title='The problem underneath the problem',
        sub='Getting 360 analysts to actually use a new SQL editor before the old one shut down.',
        meta=[('Role', ['Technical Platform PM Intern', 'The only PM on the product']), ('Timeline', ['May to August 2026']),
              ('Scope', ['ADP Studio', 'Roadmap', 'Research and prototyping', 'AI benchmarking']), ('Team', ['Engineering in India', 'Security, Legal, Metadata'])],
        goal='Move about 360 PopSQL users to ADP Studio before September 1, and get them to use it.',
        hero=('hero · moved vs adopted', 'PopSQL → ADP Studio, with "moved" and "adopted" drawn as two separate lines.'),
        impact=[('~30 → [Sept 1]', 'active users of ADP Studio, from May to the PopSQL shutdown'),
                ('20+', 'issues caught before engineering built them, ~40% faster concept-to-validation'),
                ('20+', 'LLM and MCP workflows benchmarked'),
                ('10', 'engineering teams joined the initiative that grew from my thesis'),
                ('6', 'handoff docs for the next PM')],
        overview_claim="The migration was mandatory. Adoption wasn't.",
        overview='PopSQL was shutting down on September 1, and about 360 Autodesk analysts had to move to ADP Studio. I was the only PM, with no designer, an engineering team in India and a manager on sabbatical for seven of my sixteen weeks.',
        overview_fig=('before / after', 'before and after of the editor (mock data).', 'built for how analysts work, not for feature parity'),
        built=[('A roadmap reset', 'Unblock the workflow first, then everyday usability, then AI.'),
               ('7+ redesigned workflows', 'With a 12-component design system, tested through 12+ prototypes built in Claude Code.'),
               ('An AI benchmark', '20+ LLM and MCP workflows scored on accuracy, latency, task completion and trust.'),
               ('Spec Mode', 'The working prototype next to its user stories, requirements and feedback, so ten teams built the same thing.')],
        hl='Export and AI were failing for the same reason',
        problem='Analysts kept asking for an export button. The AI assistant kept picking the wrong table. Two complaints from two groups of people.',
        fig_before=('root cause', 'a root-cause tree. "Analysts can\'t export" and "AI picks the wrong table" both point down to "tables lack classification and descriptions."', 'two symptoms, one root'),
        decision=('Argue for an export button', 'trace what happens to the data after the query'),
        result='Both came back to one gap: tables nobody had classified or described. Export needed classifications to gate safely; the assistant needed descriptions to rank tables. I found the metadata team that owned it and tied their backfills to both product problems.',
        fig_after=('spec mode', 'a 30-second Spec Mode walkthrough: prototype on the left, spec on the right.', None),
        learned=[('In enterprise AI, the model is one part of the product.', "Metadata and permissions decided the assistant's quality more than the model did."),
                 ('Understanding the org is part of the architecture.', 'Half the job was finding who owned a system, and why a constraint existed.')],
    ),
    dict(
        slug='intuit', name='Intuit', year='2024', path='/work/intuit-turbotax-signup',
        seo='TurboTax sign-up UI case study, Jasmine Gu',
        desc='Onboarding UI for TurboTax sign-up at Intuit: reusable components, animations, A/B tests, and a campaign experience with 35% higher engagement.',
        title='Sign-up flows for TurboTax',
        sub='Onboarding UI that helps more people finish signing up.',
        meta=[('Role', ['Frontend Engineer Intern']), ('Timeline', ['May to August 2024']),
              ('Scope', ['Sign-up and onboarding', 'A/B tested UI']), ('Stack', ['React, TypeScript', 'HTML and CSS'])],
        goal='Build sign-up experiences that reduce drop-off.',
        hero=('hero · sign-up flow', 'the sign-up flow as 4 screens in a row, with the A/B variant shown under the one it changed.'),
        impact=[('+35%', 'engagement on the Credit Karma × TurboTax campaign [define "engagement"]'),
                ('10+', 'reusable components'), ('3', 'animations'), ('4', 'pages shipped')],
        overview_claim='Every confusing step costs a customer.',
        overview='I built the screens people see first in TurboTax sign-up, with attention to small details, motion and responsiveness, and tested variations to see which ones kept people moving.',
        overview_fig=None,
        built=[('Cards, accordions and banners', 'Reusable components for the onboarding team.'),
               ('3 animations', 'That guide people from one step to the next.'),
               ('The Credit Karma × TurboTax campaign', 'Built end to end.')],
        hl='The Credit Karma × TurboTax campaign',
        problem='[one line: what the campaign needed people to do, and what got in the way]',
        fig_before=None,
        decision=('[the old approach]', '[the choice you made]'),
        result='Engagement rose 35%.',
        fig_after=('campaign', 'the campaign page, with the part that drove the lift called out.', 'this is what moved the number'),
        learned=[('Craft is measurable.', 'Small UI details showed up in the A/B results.'),
                 ('[second lesson]', '[one line]')],
    ),
    dict(
        slug='hack-western', name='Hack Western 13', year='2026', path='/work/hack-western-sponsor-weekend',
        seo='Hack Western 13 sponsor platform case study, Jasmine Gu',
        desc='A sponsor portal, coffee chats and judging tools for Hack Western 13, built in six days and run live for 15 sponsors.',
        title='Building the sponsor weekend in six days',
        sub='The sponsor portal, coffee chats and judging tools for Hack Western 13, built in a week and run live.',
        meta=[('Role', ['Web team co-lead', 'Designer and engineer, sponsor dashboard']), ('Timeline', ['November 14 to 22, 2026']),
              ('Scope', ['Sponsor portal', 'Coffee chats', 'Judging and organizer views']), ('Stack', ['Google Sheets, Postgres', 'Slack, Vercel cron'])],
        goal="Give sponsors, organizers and hackers a tool they'd use once, under pressure, with no training.",
        hero=('hero · four users', 'the four users (sponsor rep, HW lead, organizer, hacker) with the one screen or message each one sees.'),
        impact=[('6 days', 'from first commit to a live event'), ('15', 'sponsors ran their weekend through it'),
                ('43', 'coffee chats accepted through Slack in a day [confirm final count]'),
                ('37 teams', 'shortlisted for judging in 15 minutes'), ('~1,300', 'tests (some by teammates)'),
                ('3 → 9', 'web team tools, with 6 engineers')],
        overview_claim="Sponsors pay for time with hackers.",
        overview="Booth chats, coffee chats with recruiters, judging their own prize tracks. Last year that ran on one Google Sheet, Slack messages and the sponsorship team's memory. I had six days to replace it without taking the sheet away from the people who already worked in it.",
        overview_fig=None,
        built=[('A sponsor portal', "Opened from a link with no login, showing only that sponsor's booth, rooms and schedule."),
               ('Coffee chats by badge scan', 'The rep scans; the hacker gets a Slack DM with Accept and Decline.'),
               ('Sponsor judging', "On top of a teammate's judging system, plus the organizer judging board."),
               ('Ping bots', "On a Vercel cron, with a log page to check they're alive.")],
        hl='Where should the truth live?',
        problem="The sponsorship team ran everything from a sheet. Coffee chats needed rules (no double booking, room limits) that a sheet can't enforce.",
        fig_before=None,
        decision=('Two-way sync, or move everything into the app', 'split by who owns the data. The sheet owns setup; Postgres owns what happens at the event and mirrors it back to locked tabs'),
        result='The availability deadline moved three times, judging rules changed Sunday morning and rooms changed. Most of it was a cell edit, not a deploy.',
        fig_after=('data flow', 'Sheet → App → Postgres → Slack, with arrows labelled "reads every minute", "mirrors back" and "Accept / Decline".', 'most changes never needed me'),
        learned=[('Put the truth where people already work.', 'Not fighting the sheet meant most weekend changes never needed me.'),
                 ('A live event is a different kind of user.', 'Nobody reads instructions at a booth, so every screen got one job.')],
    ),
]


def case_page(c, nxt):
    ld = {"@context": "https://schema.org", "@type": "CreativeWork", "@id": f"{BASE}{c['path']}#work", "name": c['title'],
          "headline": c['title'], "abstract": c['sub'], "url": BASE + c['path'], "author": PERSON, "creator": PERSON,
          "sourceOrganization": {"@type": "Organization", "name": c['name']}, "isPartOf": {"@id": f"{BASE}/#profile"}}
    toc = [('impact', 'Impact'), ('overview', 'Overview'), ('built', 'What I built'), ('highlight', 'Highlight'), ('learned', 'What I learned')]
    meta = ''.join(f'<div><dt>{k}</dt><dd>{"".join(f"<span>{t(v)}</span>" for v in vs)}</dd></div>' for k, vs in c['meta'])
    stats = ''.join(f'<div class="stat rv" style="--d:{i * .06:.2f}s"><span class="n">{t(n)}</span><span class="t">{t(s)}</span></div>'
                    for i, (n, s) in enumerate(c['impact']))
    built = ''.join(f'<div class="rv" style="--d:{i * .05:.2f}s"><b>{t(a)}</b>{t(b)}</div>' for i, (a, b) in enumerate(c['built']))
    of = fig(*c['overview_fig']) if c['overview_fig'] else ''
    fb = fig(*c['fig_before'], short=True) if c['fig_before'] else ''
    fa = fig(*c['fig_after'], short=True) if c['fig_after'] else ''
    takes = ''.join(f'<div class="take rv" style="--d:{i * .12:.2f}s"><h3>{t(a)}</h3><p>{t(b)}</p></div>' for i, (a, b) in enumerate(c['learned']))
    return (head(c['seo'], c['desc'], c['path'], 'article', ld) + bar(c['name']) +
            '<nav class="toc" aria-label="On this page">' + ''.join(f'<a href="#{i}">{n}</a>' for i, n in toc) + '</nav>\n'
            f'''<main class="col">
<article>
<header class="rv">
  <figure class="hero-frame"><div class="ph" role="img" aria-label="Placeholder: {html.escape(c['hero'][1])}"><span class="tag">{html.escape(c['hero'][0])}</span></div><figcaption>Visual: {t(c['hero'][1])}</figcaption></figure>
  <h1 class="cs-title">{t(c['title'])}</h1>
  <p class="sub">{t(c['sub'])}</p>
  <dl class="meta">{meta}</dl>
  <p class="frame-note"><b>Goal.</b> {t(c['goal'])}</p>
</header>
<section id="impact" aria-labelledby="h-impact">
  <p class="label" id="h-impact">Impact</p>
  <div class="stats">{stats}</div>
</section>
<section id="overview" aria-labelledby="h-ov">
  <p class="label">Overview</p>
  <h2 class="claim rv" id="h-ov">{t(c['overview_claim'])}</h2>
  <p class="lede rv">{t(c['overview'])}</p>
  {of}
</section>
<section id="built" aria-labelledby="h-built">
  <p class="label">What I built</p>
  <h2 class="claim rv" id="h-built">The pieces, one line each.</h2>
  <div class="grid3">{built}</div>
</section>
<section id="highlight" aria-labelledby="h-hl">
  <p class="label">Highlight</p>
  <h2 class="claim rv" id="h-hl">{t(c['hl'])}</h2>
  <div class="pdr">
    <div class="box rv"><span class="k">Problem</span><p>{t(c['problem'])}</p></div>
    {fb}
    <div class="box decision rv"><span class="k">Decision</span><p><s>{t(c['decision'][0])}</s><span class="arrow" aria-label="changed to">→</span>{t(c['decision'][1])}</p></div>
    <div class="box rv"><span class="k">Result</span><p>{t(c['result'])}</p></div>
    {fa}
  </div>
</section>
<section id="learned" aria-labelledby="h-l">
  <p class="label">What I learned</p>
  <h2 class="claim rv" id="h-l">Two things I'd tell the next person.</h2>
  <div class="takes">{takes}</div>
</section>
</article>
<nav class="next" aria-label="Next case study"><div><p class="label">Next</p><a class="t" href="{nxt['slug']}.html">{t(nxt['title'])}</a></div><a href="index.html">All work</a></nav>
</main>
<script src="site.js"></script>
</body>
</html>
''')


def index_page():
    ld = {"@context": "https://schema.org", "@type": "ProfilePage", "@id": f"{BASE}/#profile", "url": f"{BASE}/", "name": "Jasmine Gu",
          "mainEntity": {**PERSON, "jobTitle": "Full-stack engineer",
                         "description": "Full-stack engineer who builds software next to the people who use it. Looking for forward deployed engineer roles.",
                         "url": f"{BASE}/", "homeLocation": {"@type": "Place", "name": "Toronto, Ontario, Canada"},
                         "alumniOf": [{"@type": "CollegeOrUniversity", "name": "Western University"}, {"@type": "CollegeOrUniversity", "name": "Ivey Business School"}],
                         "sameAs": ["https://www.linkedin.com/in/jasmine-gu-b2aa65201", "https://github.com/JasmineGu2"]}}
    rows = ''.join(f'<li class="rv" style="--d:{i * .06:.2f}s"><a href="{c["slug"]}.html"><span class="t">{t(c["title"])}</span>'
                   f'<span class="y">{c["name"]} · {c["year"]}</span><span class="s">{t(c["sub"])}</span>'
                   f'<span class="n">{t(c["impact"][0][0])} {t(c["impact"][0][1])}</span></a></li>' for i, c in enumerate(CASES))
    exp = [('2026', 'Autodesk', 'Technical Platform PM Intern', 'Only PM on ADP Studio'),
           ('2026', 'Autodesk', 'Full-Stack Engineering Intern', 'Fusion library platform, 4.6M+ users'),
           ('2025', 'Tesla', 'Frontend Engineering Intern', 'ML factory software'),
           ('2024', 'Intuit', 'Frontend Engineer Intern', 'TurboTax sign-up'),
           ('2023', 'LaurelSpace', 'Full-Stack Engineer Intern', 'CRM for childcare providers'),
           ('2023', 'OMERS', 'Solutions Engineer, ServiceNow', 'Requirements, UAT, 8+ workflows'),
           ('2022', 'Metaverse Group', 'Developer and Data Analyst Intern', 'Python outreach tool, 900+ leads')]
    exp_rows = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in exp)
    return (head('Jasmine Gu, full-stack engineer for forward deployed roles',
                 'Jasmine Gu builds software next to the people who use it, at Autodesk, Tesla and Intuit. Looking for forward deployed engineer roles in New York or the Bay Area.',
                 '/', 'profile', {"@context": "https://schema.org", **ld}) + bar() +
            f'''<main class="col">
<section class="home-top" aria-labelledby="name">
  <h1 class="sig rv" id="name">Jasmine Gu</h1>
  <p class="statement rv" style="--d:.1s">Jasmine Gu is a full-stack engineer who builds software next to the people who use it, from factory operators at Tesla to data analysts at Autodesk.</p>
  <p class="rv" style="--d:.2s">Hi, I'm Jasmine. I write the code, and I also like being in the room when someone tries it for the first time. I'm finishing a dual degree in Computer Science and Business at Western University and Ivey, and I'm looking for a forward deployed engineer role in New York or the Bay Area.</p>
  <p class="links rv" style="--d:.3s"><a href="#contact">Email</a><a href="https://www.linkedin.com/in/jasmine-gu-b2aa65201">LinkedIn</a><a href="https://github.com/JasmineGu2">GitHub</a><a href="https://www.jasminegu.com/public/resume.pdf">Resume</a></p>
</section>
<section aria-labelledby="h-work">
  <p class="label" id="h-work">Case studies</p>
  <ul class="cases">{rows}</ul>
</section>
<section aria-labelledby="h-exp">
  <p class="label" id="h-exp">Experience</p>
  <table class="exp"><tbody>{exp_rows}</tbody></table>
</section>
<section id="contact" aria-labelledby="h-c">
  <p class="label">Contact</p>
  <h2 class="claim rv" id="h-c">If your customers are stuck on something, I'd like to hear about it.</h2>
  <p class="rv"><mark>[your email]</mark> · Toronto, moving to New York or the Bay Area · available <mark>[start date]</mark></p>
</section>
<footer class="foot">Jasmine Gu · Mock: narrative-v1</footer>
</main>
<script src="site.js"></script>
</body>
</html>
''')


(OUT / 'index.html').write_text(index_page())
for i, c in enumerate(CASES):
    (OUT / f"{c['slug']}.html").write_text(case_page(c, CASES[(i + 1) % len(CASES)]))
print('wrote', ['index.html'] + [c['slug'] + '.html' for c in CASES])
