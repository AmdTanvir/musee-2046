import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import rooms from '../data/rooms.json'
import exhibits from '../data/exhibits.json'
import CroupierMascot from '../casino/components/CroupierMascot.jsx'
import { useCasino } from '../casino/CasinoContext.jsx'

// Occasional in-character breadcrumbs towards the Carnet de l'enquêteur
// — never the same line every time, and never a flat statement that
// something is wrong (the mascot only ever "doubts", it never confirms).
const DOUBT_LINES = [
  'J\'ai un doute… tout ce que je vous ai raconté n\'est peut-être pas tout à fait exact.',
  'Ma mémoire flanche parfois. Si quelque chose ici vous semble bizarre, vous avez peut-être raison.',
  'Entre nous : je ne suis plus sûr de tout ce que dit ce musée.',
]

// Frugal AI Challenge: a "guide" with zero network calls, zero model
// weights, zero external dependency — just keyword matching against data
// already in the bundle. It works fully offline (it's never been online
// to begin with) and costs essentially nothing to run on any device.
function normalize(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents so "énergie"/"energie" both match
}

function search(query) {
  const q = normalize(query.trim())
  if (!q) return []

  const roomHits = rooms.filter((r) => normalize(r.name).includes(q) || normalize(r.id).includes(q))
  if (roomHits.length) {
    return exhibits.filter((e) => roomHits.some((r) => r.id === e.room)).slice(0, 4)
  }

  const yearMatch = q.match(/(20\d{2})/)
  if (yearMatch) {
    const year = Number(yearMatch[1])
    return exhibits.filter((e) => e.year === year)
  }

  return exhibits
    .filter((e) => normalize(e.title).includes(q) || normalize(e.summary).includes(q))
    .slice(0, 4)
}

export default function MuseumGuide() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(null)
  const inputId = useId()
  const casino = useCasino()
  // Decided once per mount (not re-rolled on every open/close toggle),
  // so the line doesn't visibly change mid-conversation.
  const doubtLine = useMemo(
    () => (Math.random() < 0.4 ? DOUBT_LINES[Math.floor(Math.random() * DOUBT_LINES.length)] : null),
    [],
  )
  const carnetReady = (casino?.openedExhibitsCount ?? 0) >= 3

  const ask = (e) => {
    e.preventDefault()
    setResults(search(query))
  }

  return (
    <div className="museum-guide">
      <button
        className="btn secondary guide-toggle"
        aria-expanded={open}
        aria-controls="guide-panel"
        onClick={() => setOpen((v) => !v)}
      >
        <CroupierMascot size={24} /> Guide du musée
      </button>

      {open && (
        <div id="guide-panel" className="guide-panel" role="region" aria-label="Guide du musée">
          <p className="muted">
            Bienvenue ! Je veille sur nos 7 salles — posez-moi une question sur une salle,
            une année ou un mot-clé (ex. « climat », « 2020 », « corail »), ou tentez votre
            chance du côté de la <Link to="/salle/salle-7">Salle 7</Link>.
          </p>
          {doubtLine && <p className="guide-doubt">🎙️ {doubtLine}</p>}
          {carnetReady && (
            <p className="guide-doubt">
              🎙️ Vous observez attentivement… un <Link to="/carnet">carnet d'enquête</Link> pourrait vous intéresser.
            </p>
          )}
          <form onSubmit={ask} className="guide-form">
            <label htmlFor={inputId} className="sr-only">Votre question</label>
            <input
              id={inputId}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Parlez-moi de l'énergie…"
            />
            <button type="submit" className="btn">Chercher</button>
          </form>

          <div aria-live="polite">
            {results !== null && results.length === 0 && (
              <p>Je n'ai rien trouvé. Essayez un nom de salle (santé, énergie, climat, espace,
                 communication, société) ou une année entre 2006 et 2046.</p>
            )}
            {results !== null && results.length > 0 && (
              <ul className="guide-results">
                {results.map((e) => (
                  <li key={e.id}>
                    <Link to={`/oeuvre/${e.id}`}>
                      <span aria-hidden="true">{e.icon}</span> {e.title} ({e.year})
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
