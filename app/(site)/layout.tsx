import type { Metadata, Viewport } from 'next'
import { Figtree, Inter, JetBrains_Mono, Libre_Baskerville, Mrs_Saint_Delafield, Newsreader, Pixelify_Sans } from 'next/font/google'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { VisitTracker } from '@/components/analytics/VisitTracker'
import { SITE_METADATA } from '@/lib/portfolio/site-copy'
import { SkinSwitcher } from '@/components/site/SkinSwitcher'
import './site.css'
import './theme.css'
import './skins.css'

// The site's own root layout (route group), so none of the older pages' global CSS (app/(main)/layout.tsx) reaches it.
const figtree = Figtree({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--f-figtree', display: 'swap' })
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--f-inter', display: 'swap' })
const serif = Libre_Baskerville({ subsets: ['latin'], weight: ['400'], style: ['normal', 'italic'], variable: '--f-serif', display: 'swap' })
const sig = Mrs_Saint_Delafield({ subsets: ['latin'], weight: '400', variable: '--f-sig', display: 'swap' })
const px = Pixelify_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--f-px', display: 'swap' })
const news = Newsreader({ subsets: ['latin'], weight: ['400'], style: ['normal', 'italic'], variable: '--f-news', display: 'swap' })
// Satoshi (Indian Type Foundry, free licence via Fontshare), self-hosted
const satoshi = localFont({
  src: [
    { path: './fonts/Satoshi-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/Satoshi-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/Satoshi-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--f-satoshi', display: 'swap',
})
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--f-mono', display: 'swap' })

export const metadata: Metadata = {
  title: SITE_METADATA.title,
  description: SITE_METADATA.description,
  icons: {
    icon: [
      // the red pixel tulip from the flower bed (lib/site/client/sprites.ts); SVG for Chrome/Firefox, PNG for Safari
      { url: '/icons/tulip.svg', type: 'image/svg+xml' },
      { url: '/icons/tulip-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/icons/tulip-apple-touch.png',
  },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

// Before first paint: which top-level tab (?tab=play, or ?open=... implies Play) and dark mode (only if the visitor chose
// it; light is the default), so nothing flashes.
const prePaint = `(function(){try{var q=new URLSearchParams(location.search),r=document.documentElement;
var play=q.get('tab')==='play'||(q.has('open')&&q.get('tab')!=='work');r.classList.add(play?'wp-play':'wp-work');
var t=q.get('theme')||localStorage.getItem('cv1-theme');if(t==='dark')r.classList.add('dark')}catch(e){}})()`

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const fonts = [figtree, inter, serif, sig, px, mono, news, satoshi].map((f) => f.variable).join(' ')
  return (
    // the pre-paint script adds wp-play / wp-work / dark to <html> before React hydrates
    <html lang="en" data-look="rachel" className={fonts} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaint }} />
      </head>
      <body>
        {children}
        <SkinSwitcher />
        <Analytics />
        <SpeedInsights />
        <VisitTracker />
      </body>
    </html>
  )
}
