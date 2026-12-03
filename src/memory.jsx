// "Fading memories" mechanic: future exhibits slowly blur over time.
// A visitor can "remember" an exhibit to restore it.
import { createContext, useContext, useEffect, useState } from 'react'

const MemoryContext = createContext(null)

const FADE_MINUTES = 5 // time until a future memory is fully faded

export function MemoryProvider({ children }) {
  const [fade, setFade] = useState(0) // 0 = clear, 1 = fully faded
  const [restored, setRestored] = useState(() => new Set())

  useEffect(() => {
    const start = Date.now()
    const timer = setInterval(() => {
      const minutes = (Date.now() - start) / 60000
      setFade(Math.min(minutes / FADE_MINUTES, 1))
    }, 2000)
    return () => clearInterval(timer)
  }, [])

  const restore = (id) => setRestored((prev) => new Set(prev).add(id))

  // How faded is a given exhibit? Real exhibits never fade.
  const fadeOf = (exhibit) =>
    exhibit.type === 'future' && !restored.has(exhibit.id) ? fade : 0

  return (
    <MemoryContext.Provider value={{ fade, fadeOf, restore }}>
      {children}
    </MemoryContext.Provider>
  )
}

export const useMemory = () => useContext(MemoryContext)
