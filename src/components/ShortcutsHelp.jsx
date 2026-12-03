import { useEffect, useRef } from 'react'

const SHORTCUTS = [
  ['Ctrl/Cmd + K', 'Ouvrir la palette de commandes'],
  ['g puis s', 'Aller aux Salles'],
  ['g puis f', 'Aller à la Frise'],
  ['g puis c', 'Aller au Casino'],
  ['r', 'Exposition au hasard'],
  ['?', 'Afficher cette aide'],
  ['Échap', 'Fermer une fenêtre ouverte'],
]

export default function ShortcutsHelp({ open, onClose }) {
  const previouslyFocused = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    if (open) {
      previouslyFocused.current = document.activeElement
      closeRef.current?.focus()
    } else {
      previouslyFocused.current?.focus?.()
    }
  }, [open])

  if (!open) return null

  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}
      >
        <h2 id="shortcuts-title">Raccourcis clavier</h2>
        <dl className="shortcuts-list">
          {SHORTCUTS.map(([keys, label]) => (
            <div className="shortcuts-row" key={keys}>
              <dt><kbd>{keys}</kbd></dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
        <button ref={closeRef} className="btn secondary" onClick={onClose}>Fermer</button>
      </div>
    </div>
  )
}
