// Plain data the server reads from content/*.md for the site (app/(site)/page.tsx) and hands to the client components.

export interface SiteCard {
  id: string
  title?: string
  role?: string
  when?: string
  blurb?: string
  image?: string
  video?: string
  thumb?: string
  link?: string
  /** home-cynthia.md # Slides: a deck shown inside the popup instead of linking out */
  slides?: { src: string; title: string }[]
  /** home-cynthia.md # Decks: titled decks under the cover image */
  decks?: { title: string; ratio?: string; slides: { src: string; title: string }[] }[]
  recording?: { src: string; poster?: string }
  /** a Figma embed address; loads only when asked for */
  prototype?: string
  /** content/work-meta.md: what follows "Title / " on the grid card */
  card?: string
}

export interface SiteTab {
  name: string
  dot: string
  items: { id: string; year: string }[]
}

/** A case-study write-up, already rendered to escaped HTML on the server (same rules as the mock). */
export interface SiteCase {
  title: string
  /** paragraphs of the first section, as inline HTML */
  lede: string[]
  sections: { title: string; html: string }[]
}

/** A long illustrated popup (content/<id>-story.md), parsed by lib/site/story.ts into escaped HTML and named demos. */
export type StoryBlock =
  | { type: 'html'; html: string }
  | { type: 'demo'; name: string; words: Record<string, string>; note: string }
export interface SiteStory {
  title: string
  facts: { name: string; values: string[] }[]
  top: StoryBlock[]
  sections: { id: string; label: string; title: string; nav: string; blocks: StoryBlock[] }[]
}

/** One `# Section` of a markdown file: Key: value lines, `- list` lines and `## Sub` blocks. */
export interface MdSection {
  kv: Record<string, string>
  list: string[]
  subs: { name: string; kv: Record<string, string>; list: string[] }[]
}
export type MdDoc = Record<string, MdSection>

export interface Sticker {
  id: string
  label?: string
  note?: string
  opens?: string
}

export interface LibraryItem {
  kind: string
  title: string
  href?: string
  by?: string
}

export interface SiteData {
  workplay: { work: string; play: string; label: string; playHint: string }
  name: string
  /** intro paragraphs as inline HTML ([text](#id) opens a card, external links open a new tab) */
  intro: string[]
  links: { label: string; href: string }[]
  /** content/resume.md: the resume popup. box = left, top, width, height in % of the page */
  resume: {
    title: string; ratio: string; toggleLabel: string; download: string; open: string
    versions: { id: string; tab: string; file: string; downloadAs: string; image: string; alt: string; links: { label: string; href: string; box: number[] }[] }[]
  }
  recent: { title: string; rows: { id: string; kind: string; year: string }[] }
  tabs: SiteTab[]
  cards: Record<string, SiteCard>
  /** popup words from home-cynthia.md # Popup (features, write-up soon, scroll, visit) */
  popup: Record<string, string>
  overviews: Record<string, Record<string, string>>
  meta: { labels: Record<string, string>; items: Record<string, Record<string, string>> }
  /** which tab each card first appears under, for the popup breadcrumb */
  section: Record<string, string>
  cases: Record<string, SiteCase>
  stories: Record<string, SiteStory>
  /** small labels that the mock hardcoded in English; kept here so components hold no copy */
  a11y: Record<string, string>
  desk: MdDoc
  reading: MdDoc
  library: LibraryItem[]
  stickers: { items: Sticker[]; ui: Record<string, string> }
}
