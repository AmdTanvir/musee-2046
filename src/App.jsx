import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { MemoryProvider } from './memory.jsx'
import Home from './pages/Home.jsx'
import Rooms from './pages/Rooms.jsx'
import Room from './pages/Room.jsx'
import Exhibit from './pages/Exhibit.jsx'
import Timeline from './pages/Timeline.jsx'
import Legal from './pages/Legal.jsx'

// Reads/writes a display preference safely (storage can fail in some browsers).
function usePref(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* ignore */ }
  }, [key, value])
  return [value, setValue]
}

export default function App() {
  const [contrast, setContrast] = usePref('contrast', false)
  const [bigText, setBigText] = usePref('bigText', false)
  const location = useLocation()

  // Move focus to main content on page change (helps screen-reader & keyboard users).
  useEffect(() => {
    document.getElementById('main')?.focus()
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <MemoryProvider>
      <div className={`app ${contrast ? 'high-contrast' : ''} ${bigText ? 'big-text' : ''}`}>
        <a href="#main" className="skip-link">Aller au contenu</a>

        <header className="site-header">
          <NavLink to="/" className="logo">Musée 2046</NavLink>
          <nav aria-label="Navigation principale">
            <NavLink to="/salles">Salles</NavLink>
            <NavLink to="/frise">Frise</NavLink>
          </nav>
          <div className="a11y-tools">
            <button aria-pressed={contrast} onClick={() => setContrast(!contrast)}>
              Contraste élevé
            </button>
            <button aria-pressed={bigText} onClick={() => setBigText(!bigText)}>
              A+ Texte
            </button>
          </div>
        </header>

        <main id="main" tabIndex="-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/salles" element={<Rooms />} />
            <Route path="/salle/:roomId" element={<Room />} />
            <Route path="/oeuvre/:exhibitId" element={<Exhibit />} />
            <Route path="/frise" element={<Timeline />} />
            <Route path="/mentions-legales" element={<Legal />} />
            <Route path="*" element={<p>Page introuvable.</p>} />
          </Routes>
        </main>

        <footer className="site-footer">
          <p>Nuit de l'Info 2026 · <NavLink to="/mentions-legales">Mentions légales</NavLink> · Aucun cookie de suivi</p>
        </footer>
      </div>
    </MemoryProvider>
  )
}
