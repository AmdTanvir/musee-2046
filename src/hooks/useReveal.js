import { useEffect, useState } from 'react'

/**
 * Scroll-reveal, shared by every card grid: observes one container (not
 * one observer per card — cheaper) and flips to "visible" the first time
 * it enters the viewport, then disconnects. Under prefers-reduced-motion
 * it's visible immediately, no observer needed.
 *
 * Returns a ref-callback (pass it to the container's `ref`) and whether
 * it has become visible yet — add an "is-visible" class with the latter,
 * and let CSS fade each child in with a per-index stagger (--i).
 */
export function useReveal() {
  const [node, setNode] = useState(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!node) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true)
      return undefined
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      { threshold: 0.1 },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [node])

  return [setNode, visible]
}
