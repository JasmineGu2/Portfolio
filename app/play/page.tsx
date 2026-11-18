import type { Metadata } from 'next'
import Script from 'next/script'
import { BookShelf3D } from '@/components/portfolio/reading/BookShelf3D'
import { V32StatusBar } from '@/components/portfolio/v32/V32StatusBar'
import { getReading, READING_LABELS } from '@/lib/portfolio/reading'
import { getSetups } from '@/lib/portfolio/tools'
import { getAboutIntro } from '@/lib/portfolio/about-intro'
import { getAboutPhotos } from '@/lib/portfolio/about-photo'
import { getPlayCopy } from '@/lib/portfolio/play-copy'

export function generateMetadata(): Metadata {
  return { title: getPlayCopy().title }
}

/** A title bar like the home's: `pre|sel` shows `sel` inverted (content/play.md). */
function Bar({ text, inv, hint }: { text: string; inv?: boolean; hint?: string }) {
  const [pre, sel] = text.split('|')
  return (
    <header className={`v-bar${inv ? ' v-inv' : ''}`}>
      <p>
        {pre}
        {sel && <b className="v-play-sel">{sel}</b>}
      </p>
      {hint && <p className="v-hint">{hint}</p>}
    </header>
  )
}

/**
 * /play: the old About page rebuilt as windows on the home's v32 desktop (public/v32/theme.css + public/v32/play.css).
 * The sections are the same ones /about had, drawn by the same scripts in public/mocks (k4.js, k6.js) from the same
 * content files; play.css takes away their paper, tilt and legal-pad chrome so they sit inside the windows.
 */
export default function PlayPage() {
  const copy = getPlayCopy()
  const reading = getReading()
  const photos = getAboutPhotos()
  const intro = getAboutIntro()
  const setupsJson = JSON.stringify(getSetups()).replace(/</g, '\\u003c')
  return (
    <div className="v-page v-play">
      <link rel="stylesheet" href="/v32/play.css" />
      <div className="v-pixelwall" aria-hidden="true" />
      <pre className="v-ascii" data-v-ascii aria-hidden="true" />
      <div className="v-play-frame">
        <a href="/" className="v-play-back">
          <span aria-hidden="true">←</span>
          {copy.back}
        </a>

        <main id="journey" className="v-play-main">
          <div className="v-play-top">
            <div className="v-play-left">
              <section className="v-win v-check v-check-inv v-play-intro" aria-labelledby="play-intro-h">
                <Bar text={copy.intro} inv />
                <div className="v-play-body v-play-prose">
                  <h1 id="play-intro-h">{intro.heading}</h1>
                  {intro.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>
              {/* hero polaroids (content/about-photo.md); each one is draggable and tilts on hover */}
              <div className="q6-heros">
                {photos.map((photo, i) => (
                  <div className="q6-hero" id={`heroPol${i}`} key={photo.photo}>
                    <figure className="q6-hero-pol">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.photo} alt={photo.alt} width={768} height={1024} draggable={false} />
                      {photo.caption && <figcaption>{photo.caption}</figcaption>}
                    </figure>
                  </div>
                ))}
              </div>
            </div>
            <section className="v-win v-check v-play-tools" aria-label={copy.tools}>
              <Bar text={copy.tools} />
              <div className="v-play-body">
                <div id="notes"></div>
              </div>
            </section>
            <script id="setups-data" type="application/json" dangerouslySetInnerHTML={{ __html: setupsJson }} />
          </div>

          <div className="v-play-row v-play-mid">
            <section className="v-win v-check v-play-quests" aria-label={copy.freetime}>
              <Bar text={copy.freetime} />
              <div className="v-play-body" id="quests"></div>
            </section>
            <section className="v-win v-check v-play-trends" aria-label={copy.trends}>
              <Bar text={copy.trends} />
              <div className="v-play-body" id="trends"></div>
            </section>
          </div>

          <section className="v-win v-check v-play-pola" aria-label={copy.gallery}>
            <Bar text={copy.gallery} hint={copy.galleryhint} />
            <div className="v-play-body">
              <div id="pola"></div>
            </div>
          </section>

          <section className="v-win v-check v-play-reading" aria-labelledby="play-reading-h">
            <Bar text={copy.reading} />
            <div className="v-play-body">
              <h2 id="play-reading-h" className="v-play-h">
                {reading.title}
              </h2>
              {reading.subtitle && <p className="bs-sub">{reading.subtitle}</p>}
              <BookShelf3D items={reading.items} labels={READING_LABELS} />
            </div>
          </section>

          <section className="v-win v-check v-play-dith" aria-label={copy.skyline}>
            <Bar text={copy.skyline} />
            <div className="v-play-body">
              <div id="dith"></div>
            </div>
          </section>
        </main>

        <V32StatusBar className="v-play-status" />
      </div>

      <Script src="/v32/ascii.js" strategy="afterInteractive" />
      <Script src="/mocks/k2-data.js" strategy="beforeInteractive" />
      <Script src="/mocks/k4-data.js" strategy="beforeInteractive" />
      <Script src="/mocks/k6-ask.js" strategy="beforeInteractive" />
      <Script src="/mocks/k2.js" strategy="beforeInteractive" />
      <Script src="/mocks/k3.js" strategy="beforeInteractive" />
      <Script src="/mocks/k4.js" strategy="beforeInteractive" />
      <Script src="/mocks/k6.js" strategy="beforeInteractive" />

      <Script id="init-play" strategy="afterInteractive">
        {`
          const $ = (s) => document.querySelector(s)
          if (typeof Q !== 'undefined' && typeof K !== 'undefined') {
            Q.toolsPad($('#notes'), JSON.parse($('#setups-data').textContent))
            Q.sideQuests($('#quests'))
            Q.polaroids($('#pola'))
            Q.productTrends($('#trends'))
            Q.dither($('#dith'))
            Q.init()
            document.querySelectorAll('.q6-hero').forEach((el) => { Q.drag(el); Q.tilt(el.querySelector('.q6-hero-pol'), el) })
          }
        `}
      </Script>
    </div>
  )
}
