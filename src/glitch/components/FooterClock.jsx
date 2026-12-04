import { useEffect, useState } from 'react'
import { getDisplayedDate } from '../clock.js'

// Purely decorative (aria-hidden) — a footer clock that mostly just
// tells the time, except for a brief recurring window where it runs
// backwards (see clock.js). Under prefers-reduced-motion the glitch
// window is skipped entirely: a plain, accurate, static-feeling clock
// instead of a "motion" effect — per the brief's requirement that every
// motion-based glitch has a static equivalent.
export default function FooterClock() {
  const [elapsed, setElapsed] = useState(0)
  const [now, setNow] = useState(() => new Date())
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed((e) => e + 1)
      setNow(new Date())
    }, 1000)
    return () => clearInterval(id)
  }, [])

  const displayed = reduced ? now : getDisplayedDate(now, elapsed)
  const text = displayed.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  return <span className="footer-clock" aria-hidden="true">{text}</span>
}
