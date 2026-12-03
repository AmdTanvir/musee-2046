import { useEffect, useRef } from 'react'

/**
 * Global keyboard shortcuts: Ctrl/Cmd+K (always, even while typing — the
 * universal command-palette convention), "g" then a letter (g s / g f /
 * g c, GitHub-style "go to" sequence, 1.2s to complete), "r" for a
 * random exhibit, "?" for the shortcuts help. Ignored while the focus is
 * on an input/textarea/contenteditable, or while a modifier is held —
 * so typing in the palette's own search box never triggers these.
 */
export function useGlobalShortcuts(handlers) {
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers
  const prefixRef = useRef(null)
  const prefixTimer = useRef(null)

  useEffect(() => {
    const isTypingTarget = (el) =>
      !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)

    const onKeyDown = (e) => {
      const h = handlersRef.current
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        h.openPalette?.()
        return
      }
      if (isTypingTarget(e.target) || e.ctrlKey || e.metaKey || e.altKey) return

      if (prefixRef.current === 'g') {
        prefixRef.current = null
        clearTimeout(prefixTimer.current)
        if (e.key === 's') h.goSalles?.()
        else if (e.key === 'f') h.goFrise?.()
        else if (e.key === 'c') h.goCasino?.()
        return
      }
      if (e.key === 'g') {
        prefixRef.current = 'g'
        prefixTimer.current = setTimeout(() => { prefixRef.current = null }, 1200)
        return
      }
      if (e.key === 'r') { h.random?.(); return }
      if (e.key === '?') { h.openHelp?.() }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      clearTimeout(prefixTimer.current)
    }
  }, [])
}
