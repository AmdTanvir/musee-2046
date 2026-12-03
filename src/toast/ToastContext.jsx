// A small toast/notification system: one aria-live="polite" region,
// stacked cards, auto-dismiss (paused on hover/focus so you can actually
// read one before it disappears), a manual dismiss button. Used only for
// real events — see callers of useToast() for the honest list: chips
// won/spent, a memory restored, a favourite added/removed, the Konami
// jackpot, an AI-line fallback.
import { createContext, useCallback, useContext, useRef, useState } from 'react'

const ToastContext = createContext(null)
const DEFAULT_DURATION = 4000

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
  }, [])

  const schedule = useCallback((id, duration) => {
    clearTimeout(timers.current.get(id))
    timers.current.set(id, setTimeout(() => dismiss(id), duration))
  }, [dismiss])

  const notify = useCallback((message, variant = 'info', duration = DEFAULT_DURATION) => {
    const id = (idRef.current += 1)
    setToasts((prev) => [...prev, { id, message, variant }])
    schedule(id, duration)
    return id
  }, [schedule])

  const pause = (id) => clearTimeout(timers.current.get(id))
  const resume = (id, duration = DEFAULT_DURATION) => schedule(id, duration)

  const value = {
    notify,
    success: (msg, d) => notify(msg, 'success', d),
    info: (msg, d) => notify(msg, 'info', d),
    warning: (msg, d) => notify(msg, 'warning', d),
    error: (msg, d) => notify(msg, 'error', d),
    dismiss,
  }

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast toast-${t.variant}`}
            role="status"
            onMouseEnter={() => pause(t.id)}
            onMouseLeave={() => resume(t.id)}
            onFocus={() => pause(t.id)}
            onBlur={() => resume(t.id)}
          >
            <span className="toast-message">{t.message}</span>
            <button className="toast-close" aria-label="Fermer la notification" onClick={() => dismiss(t.id)}>✕</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
