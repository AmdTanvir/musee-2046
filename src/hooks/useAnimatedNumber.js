import { useEffect, useRef, useState } from 'react'

/**
 * Tweens a displayed integer towards `value` over `duration` ms whenever
 * it changes — used for the memory-chip counter so a win/loss reads as a
 * little count-up/down instead of an instant jump. Snaps immediately
 * under prefers-reduced-motion.
 */
export function useAnimatedNumber(value, duration = 500) {
  const [display, setDisplay] = useState(value)
  const fromRef = useRef(value)
  const rafRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value)
      fromRef.current = value
      return undefined
    }
    const from = fromRef.current
    if (from === value) return undefined
    const start = performance.now()

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - t) * (1 - t) // ease-out
      setDisplay(Math.round(from + (value - from) * eased))
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        fromRef.current = value
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [value, duration])

  return display
}
