// A small local log of what you've actually done in the Casino du Temps
// — which rooms the wheel sent you to, which croupier rounds you won
// or lost. Entirely separate from CasinoContext (chips, the bandit, the
// croupier's skill model): this is read-only history, additive, and
// never affects game logic — it just lets the Historique page answer
// "what have I actually done here?"
import { createContext, useContext, useEffect, useState } from 'react'

const STORAGE_KEY = 'musee-2046-casino-history-v1'
const MAX_ENTRIES = 50

let idCounter = 0

function loadEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveEvents(events) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
  } catch {
    /* localStorage unavailable (private mode, quota, ...) — fail silently */
  }
}

const HistoryContext = createContext(null)

export function HistoryProvider({ children }) {
  const [events, setEvents] = useState(loadEvents)

  useEffect(() => saveEvents(events), [events])

  const record = (event) => {
    idCounter += 1
    setEvents((prev) => [{ ...event, id: idCounter, time: Date.now() }, ...prev].slice(0, MAX_ENTRIES))
  }

  return <HistoryContext.Provider value={{ events, record }}>{children}</HistoryContext.Provider>
}

export const useHistory = () => useContext(HistoryContext)
