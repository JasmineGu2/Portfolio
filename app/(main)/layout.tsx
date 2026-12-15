import type { Metadata } from 'next'
import { Agentation } from 'agentation'
import { Toaster } from 'sonner'
import { SoundProvider } from '@/components/portfolio/SoundProvider'
import { PortfolioStateProvider } from '@/components/portfolio/PortfolioStateContext'
import { BentoWorkspaceProvider } from '@/components/portfolio/bento-workflows/BentoWorkspaceContext'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { VisitTracker } from '@/components/analytics/VisitTracker'
import { SiteCursor } from '@/components/portfolio/cursor/SiteCursor'
import { VideoAutoplay } from '@/components/portfolio/VideoAutoplay'
import { SITE_METADATA } from '@/lib/portfolio/site-copy'
import '../globals.css'

export const metadata: Metadata = {
  title: SITE_METADATA.title,
  description: SITE_METADATA.description,
  // SVG for Chrome/Firefox; Safari ignores SVG favicons, so it gets the PNG (and /favicon.ico) of the same blue square.
  icons: {
    icon: [
      { url: '/icons/favicon.svg', type: 'image/svg+xml' },
      { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/mocks/k2.css" />
        <link rel="stylesheet" href="/mocks/k3.css" />
        <link rel="stylesheet" href="/mocks/k4.css" />
        <link rel="stylesheet" href="/mocks/k6.css" />
        {/* the v32 theme shared with the static home: tokens, grain, pixel block, windows, status bar, pixel cursor */}
        <link rel="stylesheet" href="/v32/theme.css" />
      </head>
      <body style={{ margin: 0, padding: 0 }} className="q q6" data-map="blue">
        <SoundProvider>
          <PortfolioStateProvider>
            <BentoWorkspaceProvider>{children}</BentoWorkspaceProvider>
          </PortfolioStateProvider>
        </SoundProvider>
        {/*
          Three independent layers, because any single one has a blind spot:
          Vercel's script can be ad-blocked, and the server-side middleware can't
          see viewport, engagement time, or outbound clicks. See lib/analytics/events.ts.
        */}
        <Analytics />
        <SpeedInsights />
        <VisitTracker />
        <SiteCursor />
        <VideoAutoplay />
        <Toaster position="bottom-right" />
        {process.env.NODE_ENV === 'development' && <Agentation endpoint="http://localhost:4747" />}
      </body>
    </html>
  )
}
