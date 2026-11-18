import Script from 'next/script'
import { V32StatusBar } from '@/components/portfolio/v32/V32StatusBar'
import type { CaseStudy, CaseStudyBlock, CaseStudyMedia } from '@/lib/portfolio/case-studies'
import { CASE_STUDY_LABELS } from '@/lib/portfolio/case-studies'
import { TableOfContents } from './TableOfContents'
import styles from './case-study.module.css'

function Block({ block }: { block: CaseStudyBlock }) {
  switch (block.type) {
    case 'paragraph':
      return <p className={styles.paragraph}>{block.text}</p>
    case 'emphasis':
      return <p className={styles.emphasis}>{block.text}</p>
    case 'subhead':
      return <h3 className={styles.subhead}>{block.text}</h3>
    case 'tags':
      return (
        <ul className={styles.tags}>
          {block.items.map((item) => (
            <li key={item} className={styles.tag}>
              {item}
            </li>
          ))}
        </ul>
      )
    case 'list':
      return (
        <ul className={styles.list}>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )
    case 'table':
      return (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {block.head.map((cell, i) => (
                  <th key={i} scope="col">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
  }
}

function HeroMedia({ media }: { media: CaseStudyMedia }) {
  const contain = media.fit === 'contain'
  const fit = contain ? styles.contain : styles.cover
  return (
    <figure className={contain ? `${styles.figure} ${styles.figureContain}` : styles.figure} style={{ aspectRatio: media.aspect }}>
      {media.kind === 'video' ? (
        <video
          className={`${styles.media} ${fit}`}
          src={media.src}
          poster={media.poster}
          aria-label={media.alt}
          muted
          loop
          playsInline
          autoPlay
          preload="none"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={`${styles.media} ${fit}`} src={media.src} alt={media.alt} />
      )}
    </figure>
  )
}

function OverviewStrip({ columns }: { columns: NonNullable<CaseStudy['overview']> }) {
  return (
    <dl className={styles.overview}>
      {columns.map((col) => (
        <div key={col.label} className={styles.overviewCol}>
          <dt className={styles.overviewLabel}>{col.label}</dt>
          {col.values.map((v) => (
            <dd key={v} className={styles.overviewValue}>
              {v}
            </dd>
          ))}
        </div>
      ))}
    </dl>
  )
}

/**
 * A long-form case study in the home's v32 theme (public/v32/theme.css): grey grain desktop, the navy pixel block on the
 * left, the ASCII field on the right, the article in a square ink-framed window with an inverted navy label bar, the
 * overview strip at its top, the section list beside it, and the home's status bar pinned at the bottom.
 */
export function CaseStudyArticle({ study }: { study: CaseStudy }) {
  const tocItems = study.sections.map((section) => ({ id: section.id, label: section.tocLabel ?? section.heading }))
  const meta = study.meta.join(' · ')
  const hasWriteUp = study.sections.length > 0

  return (
    <div className={`v-page ${styles.page}`}>
      <div className="v-pixelwall" aria-hidden="true" />
      <pre className="v-ascii" data-v-ascii aria-hidden="true" />
      <Script src="/v32/ascii.js" strategy="afterInteractive" />
      <div className={styles.frame}>
        <div className={styles.topRow}>
          {/* a plain link on purpose: the home is a static page, so it needs a full page load */}
          <a href={CASE_STUDY_LABELS.backHref} className={styles.back}>
            <span aria-hidden="true">←</span>
            {CASE_STUDY_LABELS.back}
          </a>
        </div>

        {hasWriteUp && (
          <aside className={styles.aside}>
            <TableOfContents items={tocItems} label={CASE_STUDY_LABELS.onThisPage} ariaLabel={CASE_STUDY_LABELS.tocAria} />
          </aside>
        )}

        <article className={`v-win v-check v-check-inv ${styles.article}`}>
          <div className="v-bar v-inv">
            <p>{study.eyebrow ?? study.title}</p>
          </div>
          <div className={styles.inner}>
            <header>
              <h1 className={styles.title}>{study.title}</h1>
              {study.dek && <p className={styles.dek}>{study.dek}</p>}
              {meta && <p className={styles.meta}>{meta}</p>}
            </header>

            {study.overview && study.overview.length > 0 && <OverviewStrip columns={study.overview} />}

            {study.heroMedia && <HeroMedia media={study.heroMedia} />}

            {study.tags && study.tags.length > 0 && (
              <div className={styles.tagRow} aria-label={CASE_STUDY_LABELS.tagsAria} role="group">
                <Block block={{ type: 'tags', items: study.tags }} />
              </div>
            )}

            {!hasWriteUp && <p className={styles.comingSoon}>{CASE_STUDY_LABELS.comingSoon}</p>}

            <div className={styles.body}>
              {study.sections.map((section) => (
                <section key={section.id} className={styles.section} aria-labelledby={section.id}>
                  <h2 id={section.id} className={styles.heading} tabIndex={-1}>
                    {section.heading}
                  </h2>
                  {section.blocks.map((block, index) => (
                    <Block key={index} block={block} />
                  ))}
                </section>
              ))}
            </div>
          </div>
        </article>

        <V32StatusBar className={styles.status} />
      </div>
      <div data-case-study-end aria-hidden style={{ height: 1 }} />
    </div>
  )
}
