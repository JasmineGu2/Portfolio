'use client'

/**
 * The site cursor is now a navy pixel-art mouse pointer drawn by CSS (`cursor: url(/v32/cursor-*.svg)` in
 * public/v32/theme.css): an arrow everywhere, a pixel hand on links and buttons, the I-beam in text fields. It applies
 * only under `(hover: hover) and (pointer: fine)`, so touch devices keep no cursor, and nothing animates, so reduced
 * motion needs no special case. The old orange dot that followed the pointer is in ./_to_delete/SiteCursor.tsx.
 *
 * This component only keeps the flag that tells the about-page scripts in public/mocks (k2.js `K.cursor`) not to
 * draw their own JS cursor.
 */
if (typeof window !== 'undefined') (window as Window & { pfSiteCursor?: boolean }).pfSiteCursor = true

export function SiteCursor() {
  return null
}
