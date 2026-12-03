import { useEffect, useRef, useState } from 'react'

const HISTORY_LENGTH = 24

// Simulates one tick of a connected reef-monitoring buoy: temperature and
// pH drift slowly (a random walk, not pure noise), and coral health
// reacts to temperature — the warmer it gets above baseline, the faster
// health declines, until restoration effort (simulated) pulls it back up.
function nextReading(prev) {
  const temp = clamp(prev.temp + (Math.random() - 0.5) * 0.4, 26, 31)
  const ph = clamp(prev.ph + (Math.random() - 0.5) * 0.03, 7.9, 8.3)
  const stress = Math.max(0, temp - 28.5) * 1.8
  const recovery = 0.6
  const health = clamp(prev.health - stress + recovery, 40, 100)
  return { temp, ph, health }
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v))
}

export default function DigitalTwin({ label = 'Bouée de surveillance — Récif Jumeau n°7' }) {
  const [reading, setReading] = useState({ temp: 27.2, ph: 8.1, health: 92 })
  const [history, setHistory] = useState([])
  const readingRef = useRef(reading)
  readingRef.current = reading

  useEffect(() => {
    const id = setInterval(() => {
      const next = nextReading(readingRef.current)
      setReading(next)
      setHistory((h) => [...h.slice(-(HISTORY_LENGTH - 1)), next.health])
    }, 1800)
    return () => clearInterval(id)
  }, [])

  const alert = reading.health < 70
  const points = history
    .map((h, i) => `${(i / (HISTORY_LENGTH - 1)) * 100},${100 - h}`)
    .join(' ')

  return (
    <div className="digital-twin" aria-label={label}>
      <p className="eyebrow">🛰️ Jumeau numérique en direct — données simulées</p>
      <div className="twin-gauges">
        <div className="twin-gauge">
          <span className="twin-value">{reading.temp.toFixed(1)}°C</span>
          <span className="twin-label">Température de l'eau</span>
        </div>
        <div className="twin-gauge">
          <span className="twin-value">{reading.ph.toFixed(2)}</span>
          <span className="twin-label">pH de l'eau</span>
        </div>
        <div className={`twin-gauge ${alert ? 'twin-alert' : ''}`}>
          <span className="twin-value">{reading.health.toFixed(0)}%</span>
          <span className="twin-label">Santé du corail</span>
        </div>
      </div>
      {history.length > 1 && (
        <svg className="twin-sparkline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
      )}
      <p className="twin-status" role={alert ? 'alert' : undefined}>
        {alert
          ? '⚠️ Alerte : stress thermique détecté, intervention de restauration en cours.'
          : '✅ Récif stable — les coraux résistants à la chaleur tiennent bon.'}
      </p>
    </div>
  )
}
