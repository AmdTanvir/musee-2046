import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { buildSearchIndex } from '../search/searchIndex.js'
import { runSearch } from '../search/search.js'

/**
 * Ctrl/Cmd+K command palette: fuzzy + natural-language search across
 * exhibits/rooms/pages (see src/search/), plus a handful of quick
 * actions. Full dialog semantics: role="dialog", aria-modal, focus
 * moves to the input on open and returns to whatever opened it on
 * close. Only one element inside is ever focusable (the input) — arrow
 * keys move a virtual selection via aria-activedescendant, the standard
 * ARIA combobox pattern, so a "focus trap" is just "don't let Tab leave
 * the input."
 */
export default function CommandPalette({ open, onClose, casino, theme, onToggleTheme }) {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const previouslyFocused = useRef(null)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const index = useMemo(() => buildSearchIndex(casino.konamiUnlocked), [casino.konamiUnlocked])
  const weights = casino.wheelWeights ? casino.wheelWeights() : null

  const goTo = (to) => { navigate(to); onClose() }

  const quickActions = useMemo(() => ([
    { id: 'action-casino', kind: 'action', icon: '🎡', title: 'Aller au Casino du Temps', subtitle: 'La Roulette du Destin', run: () => goTo('/roulette') },
    {
      id: 'action-random',
      kind: 'action',
      icon: '🎲',
      title: 'Exposition au hasard',
      subtitle: 'Mise au hasard',
      run: () => {
        const pool = index.filter((e) => e.kind === 'exhibit')
        const pick = pool[Math.floor(Math.random() * pool.length)]
        if (pick) goTo(pick.to)
      },
    },
    { id: 'action-theme', kind: 'action', icon: '🎨', title: 'Changer de thème', subtitle: theme, run: () => { onToggleTheme(); onClose() } },
    {
      id: 'action-sound',
      kind: 'action',
      icon: casino.soundOn ? '🔊' : '🔇',
      title: casino.soundOn ? 'Désactiver les sons' : 'Activer les sons',
      run: () => { casino.setSoundOn(!casino.soundOn); onClose() },
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ]), [index, theme, casino.soundOn])

  const results = useMemo(() => {
    if (!query.trim()) return quickActions
    return runSearch(index, query, weights).map((e) => ({ ...e, run: () => goTo(e.to) }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, index, weights, quickActions])

  useEffect(() => {
    if (open) {
      previouslyFocused.current = document.activeElement
      setQuery('')
      setActiveIndex(0)
      const id = requestAnimationFrame(() => inputRef.current?.focus())
      return () => cancelAnimationFrame(id)
    }
    previouslyFocused.current?.focus?.()
    return undefined
  }, [open])

  useEffect(() => { setActiveIndex(0) }, [query])

  if (!open) return null

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)); return }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); return }
    if (e.key === 'Enter') { e.preventDefault(); results[activeIndex]?.run(); return }
    if (e.key === 'Tab') e.preventDefault() // only the input is focusable in here
  }

  return (
    <div
      className="modal-overlay"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="modal palette" role="dialog" aria-modal="true" aria-label="Palette de commandes" onKeyDown={onKeyDown}>
        <input
          ref={inputRef}
          className="palette-input"
          type="text"
          placeholder="Rechercher… ou « énergie après 2030 »"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={results[activeIndex] ? `palette-item-${results[activeIndex].id}` : undefined}
          autoComplete="off"
        />
        <ul id="palette-list" className="palette-list" role="listbox" aria-label="Résultats">
          {results.length === 0 && <li className="palette-empty">Aucun résultat pour « {query} ».</li>}
          {results.map((r, i) => (
            <li
              key={r.id}
              id={`palette-item-${r.id}`}
              role="option"
              aria-selected={i === activeIndex}
              className={`palette-item ${i === activeIndex ? 'is-active' : ''}`}
              onMouseEnter={() => setActiveIndex(i)}
              onClick={() => r.run()}
            >
              <span className="palette-icon" aria-hidden="true">{r.icon ?? '▸'}</span>
              <span className="palette-text">
                <span className="palette-title">{r.title}</span>
                {r.subtitle && <span className="palette-subtitle">{r.subtitle}</span>}
              </span>
              {r.recommended && <span className="palette-badge">Recommandé</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
