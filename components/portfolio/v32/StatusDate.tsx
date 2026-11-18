'use client'

import { useEffect, useState } from 'react'

/** Today's date, written like the home's status bar. Rendered after mount so the static page never shows a stale day. */
export function StatusDate({ className }: { className?: string }) {
  const [date, setDate] = useState('')
  useEffect(() => {
    setDate(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
  }, [])
  return <span className={className}>{date}</span>
}
