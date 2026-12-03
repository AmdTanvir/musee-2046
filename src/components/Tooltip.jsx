import { useId, useState } from 'react'

// Accessible tooltip: shows on hover AND keyboard focus (not just hover,
// which would make it invisible to keyboard users), and Escape dismisses
// it without moving focus away. The trigger gets aria-describedby so
// screen readers announce the tip regardless of whether it's visible.
export default function Tooltip({ label, children }) {
  const [open, setOpen] = useState(false)
  const id = useId()

  const show = () => setOpen(true)
  const hide = () => setOpen(false)
  const onKeyDown = (e) => { if (e.key === 'Escape') hide() }

  return (
    <span
      className="tooltip-wrap"
      onPointerEnter={show}
      onPointerLeave={hide}
      onFocus={show}
      onBlur={hide}
      onKeyDown={onKeyDown}
    >
      {typeof children === 'function' ? children({ 'aria-describedby': id }) : children}
      <span role="tooltip" id={id} className={`tooltip-bubble ${open ? 'is-open' : ''}`}>
        {label}
      </span>
    </span>
  )
}
