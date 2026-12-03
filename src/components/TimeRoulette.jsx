import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import exhibits from '../data/exhibits.json'

// Casino-style mechanic, no real stakes: spins through random exhibits at
// a decelerating pace (like a slot machine) before landing on one and
// opening it — a playful way to discover an exhibit you hadn't picked.
export default function TimeRoulette() {
  const navigate = useNavigate()
  const [spinning, setSpinning] = useState(false)
  const [preview, setPreview] = useState(null)
  const timeoutRef = useRef(null)

  // Stop the spin if the visitor leaves the page mid-spin; otherwise the
  // pending timeout would still navigate them away a moment later.
  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  const spin = () => {
    if (spinning) return
    setSpinning(true)

    const steps = 14
    let step = 0
    // Decelerating spin: each step waits a little longer than the last —
    // the classic slot-machine "winding down" feel.
    const runStep = () => {
      const pick = exhibits[Math.floor(Math.random() * exhibits.length)]
      setPreview(pick)
      step += 1
      if (step < steps) {
        const delay = 60 + step * 18 // 60ms → ~300ms as it slows down
        timeoutRef.current = setTimeout(runStep, delay)
      } else {
        setSpinning(false)
        timeoutRef.current = setTimeout(() => navigate(`/oeuvre/${pick.id}`), 500)
      }
    }
    runStep()
  }

  return (
    <div className="roulette">
      <button
        className="btn secondary"
        onClick={spin}
        disabled={spinning}
        aria-describedby="roulette-preview"
      >
        🎰 Hasard temporel
      </button>
      <p id="roulette-preview" className="roulette-preview" aria-live="polite">
        {preview
          ? <><span aria-hidden="true">{preview.icon}</span> {preview.title} ({preview.year})</>
          : 'Laissez le hasard choisir un souvenir pour vous.'}
      </p>
    </div>
  )
}
