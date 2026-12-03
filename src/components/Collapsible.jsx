import { useId, useState } from 'react'

// A <details>-like disclosure, but animatable: native <details> toggles
// `display: none` instantly with no hook for a transition. This uses the
// grid-template-rows 0fr → 1fr trick instead, which animates smoothly
// with no JS height measurement — and the global prefers-reduced-motion
// rule (`* { transition: none !important }`) already neutralises it.
export default function Collapsible({ summary, children, className = '', defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()

  return (
    <div className={`collapsible ${className}`}>
      <button
        type="button"
        className="collapsible-summary"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="collapsible-caret" aria-hidden="true">▶</span>
        {summary}
      </button>
      <div id={id} className={`collapsible-body ${open ? 'is-open' : ''}`}>
        <div className="collapsible-inner">{children}</div>
      </div>
    </div>
  )
}
