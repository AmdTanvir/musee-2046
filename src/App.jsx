import { lazy, Suspense, useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { MemoryProvider } from './memory.jsx'
import MemoryLoader from './components/MemoryLoader.jsx'
import EcoBadge from './components/EcoBadge.jsx'
import MuseumGuide from './components/MuseumGuide.jsx'

// Lazy-loaded: each route ships as its own chunk, so navigating around the
// museum after first load costs 0 extra bytes for pages you haven't
// visited yet, and non-zero-but-small ones you have — see the EcoBadge.
const Home = lazy(() => import('./pages/Home.jsx'))
const Rooms = lazy(() => import('./pages/Rooms.jsx'))
const Room = lazy(() => import('./pages/Room.jsx'))
const Exhibit = lazy(() => import('./pages/Exhibit.jsx'))
const Timeline = lazy(() => import('./pages/Timeline.jsx'))
const Legal = lazy(() => import('./pages/Legal.jsx'))
const Escape = lazy(() => import('./pages/Escape.jsx'))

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
          <Suspense fallback={<MemoryLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/salles" element={<Rooms />} />
              <Route path="/salle/:roomId" element={<Room />} />
              <Route path="/oeuvre/:exhibitId" element={<Exhibit />} />
              <Route path="/frise" element={<Timeline />} />
              <Route path="/mentions-legales" element={<Legal />} />
              <Route path="/salle-secrete" element={<Escape />} />
              <Route path="*" element={<p>Page introuvable.</p>} />
            </Routes>
          </Suspense>
        </main>

        <footer className="site-footer">
          <p>
            Nuit de l'Info 2026 · <NavLink to="/mentions-legales">Mentions légales</NavLink> ·
            Aucun cookie de suivi · <NavLink to="/salle-secrete" title="Salle sécurisée">🔒</NavLink>
          </p>
          <EcoBadge />
        </footer>

        <MuseumGuide />
      </div>
    </MemoryProvider>
  )
}
