import { useState } from 'react'
import exhibits from '../data/exhibits.json'
import ExhibitCard from '../components/ExhibitCard.jsx'
import { useCasino } from '../casino/CasinoContext.jsx'
import { visibleExhibits } from '../casino/secretExhibits.js'
import { useReveal } from '../hooks/useReveal.js'

export default function Timeline() {
  const [year, setYear] = useState(2046)
  const { konamiUnlocked } = useCasino()
  const [gridRef, visible] = useReveal()
  const items = visibleExhibits(exhibits, konamiUnlocked)
    .filter((e) => e.year <= year)
    .sort((a, b) => a.year - b.year)

  return (
    <section>
      <h1>La frise du temps</h1>
      <label htmlFor="year" className="lead">
        Voyager jusqu'en <strong>{year}</strong>
      </label>
      <input
        id="year"
        type="range"
        min="2006"
        max="2046"
        value={year}
        onChange={(e) => setYear(Number(e.target.value))}
        className="slider"
      />
      <p className="muted" aria-live="polite">{items.length} œuvre(s) jusqu'en {year}</p>
      <div className={`grid ${visible ? 'is-visible' : ''}`} ref={gridRef}>
        {items.map((e, i) => <ExhibitCard key={e.id} exhibit={e} style={{ '--i': i }} />)}
      </div>
    </section>
  )
}
