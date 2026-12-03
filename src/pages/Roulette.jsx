import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import rooms from '../data/rooms.json'
import exhibits from '../data/exhibits.json'
import ExhibitCard from '../components/ExhibitCard.jsx'
import CroupierMascot from '../casino/components/CroupierMascot.jsx'
import { useCasino } from '../casino/CasinoContext.jsx'
import { getObservationCount } from '../casino/bandit.js'
import { playWheelTick } from '../casino/sounds.js'
import { visibleExhibits } from '../casino/secretExhibits.js'

const SECTOR_COLORS = ['#ffd23f', '#7fd8ff', '#ff6b6b', '#8ad1a1', '#c99bff', '#ffb37f']
const SPIN_DURATION_MS = 2600

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

// Builds SVG sector paths sized by `weights` (one weight per room, already
// normalised to sum to 1 by bandit.getWeights). Also returns the angle at
// the *middle* of each room's sector, so the spin animation can land the
// pointer exactly on the room Thompson Sampling actually chose.
function buildSectors(weights) {
  let angle = 0
  return rooms.map((room, i) => {
    const sweep = (weights[room.id] ?? 1 / rooms.length) * 360
    const start = angle
    const end = angle + sweep
    const mid = start + sweep / 2
    angle = end
    const toXY = (deg) => {
      const rad = ((deg - 90) * Math.PI) / 180
      return [50 + 48 * Math.cos(rad), 50 + 48 * Math.sin(rad)]
    }
    const [x1, y1] = toXY(start)
    const [x2, y2] = toXY(end)
    const largeArc = sweep > 180 ? 1 : 0
    return {
      room,
      path: `M 50 50 L ${x1} ${y1} A 48 48 0 ${largeArc} 1 ${x2} ${y2} Z`,
      mid,
      color: SECTOR_COLORS[i % SECTOR_COLORS.length],
    }
  })
}

export default function Roulette() {
  const casino = useCasino()
  const { chips, soundOn, wheelWeights } = casino
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [tourRoomId, setTourRoomId] = useState(null)
  const [skipped, setSkipped] = useState(() => new Set())
  const tickTimer = useRef(null)

  const weights = wheelWeights()
  const sectors = buildSectors(weights)

  useEffect(() => () => clearInterval(tickTimer.current), [])

  const spin = () => {
    if (spinning) return
    setSpinning(true)
    setTourRoomId(null)
    setSkipped(new Set())

    const chosenId = casino.spinWheel()
    const chosenSector = sectors.find((s) => s.room.id === chosenId)
    const reduced = prefersReducedMotion()

    if (reduced) {
      // No animation to run — reveal almost immediately rather than
      // forcing a wait with nothing moving on screen.
      setRotation((r) => r + (360 - chosenSector.mid))
      setTimeout(() => {
        setSpinning(false)
        setTourRoomId(chosenId)
      }, 150)
      return
    }

    const fullSpins = 3 + Math.floor(Math.random() * 2)
    // The pointer is fixed at the top (12 o'clock); rotate the wheel so
    // the chosen sector's midpoint ends up there.
    setRotation((r) => r + fullSpins * 360 + (360 - chosenSector.mid))

    if (soundOn) {
      let ticks = 0
      tickTimer.current = setInterval(() => {
        playWheelTick()
        ticks += 1
        if (ticks > 18) clearInterval(tickTimer.current)
      }, 140)
    }

    setTimeout(() => {
      clearInterval(tickTimer.current)
      setSpinning(false)
      setTourRoomId(chosenId)
    }, SPIN_DURATION_MS)
  }

  const tourRoom = tourRoomId ? rooms.find((r) => r.id === tourRoomId) : null
  const tourExhibits = tourRoom
    ? visibleExhibits(exhibits, casino.konamiUnlocked).filter((e) => e.room === tourRoom.id).slice(0, 3)
    : []

  const skipExhibit = (exhibitId, roomId) => {
    if (skipped.has(exhibitId)) return
    setSkipped((prev) => new Set(prev).add(exhibitId))
    // Explicit "skipped quickly" signal — a miss for this room's arm.
    casino.recordRoomInterest(roomId, 0)
  }

  return (
    <section className="roulette-page">
      <p className="eyebrow">Le Casino du Temps</p>
      <h1>La Roulette du Destin</h1>
      <p className="lead">
        Laissez la roue choisir votre prochaine salle. Elle a l'air de tourner au hasard —
        en réalité, elle apprend peu à peu ce que vous aimez, sans jamais s'enfermer dans
        un seul thème.
      </p>

      <div className="wheel-area">
        <div className="wheel-wrap">
          <svg
            className="wheel-svg"
            viewBox="0 0 100 100"
            style={{ transform: `rotate(${rotation}deg)` }}
            aria-hidden="true"
            focusable="false"
          >
            {sectors.map((s) => (
              <path key={s.room.id} d={s.path} fill={s.color} stroke="var(--surface)" strokeWidth="0.6" />
            ))}
            <circle cx="50" cy="50" r="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.5" />
          </svg>
          <div className="wheel-pointer" aria-hidden="true">▼</div>
        </div>

        <button className="btn" onClick={spin} disabled={spinning}>
          {spinning ? 'Les jeux sont faits…' : '🎡 Tourner la roue'}
        </button>

        <p className="wheel-result" aria-live="polite">
          {spinning && 'Les jeux sont faits… la roue tourne.'}
          {!spinning && tourRoom && `La roue s'arrête sur : ${tourRoom.icon} ${tourRoom.name}`}
          {!spinning && !tourRoom && 'Faites tourner la roue pour commencer une visite guidée.'}
        </p>
      </div>

      <details className="why-panel">
        <summary>🎙️ Pourquoi cette salle ?</summary>
        <div className="why-content">
          <div className="why-mascot">
            <CroupierMascot />
            <p>
              Chaque salle est une « option » que la roue soupèse. Les barres ci-dessous sont
              l'estimation actuelle de votre intérêt pour chaque salle — plus vous explorez,
              plus elles bougent. La roue garde toujours un peu de hasard : c'est
              l'<strong>exploration</strong> (découvrir autre chose) contre
              l'<strong>exploitation</strong> (vous proposer ce que vous aimez déjà).
            </p>
          </div>
          <ul className="why-bars">
            {rooms.map((room) => (
              <li key={room.id}>
                <span className="why-label">{room.icon} {room.name}</span>
                <span className="why-bar-track">
                  <span className="why-bar-fill" style={{ width: `${Math.round((weights[room.id] ?? 0) * 100)}%` }} />
                </span>
                <span className="why-pct">
                  {Math.round((weights[room.id] ?? 0) * 100)}%
                  <span className="muted"> · {getObservationCount(casino.bandit ?? { alpha: {}, beta: {} }, room.id) || 0} visites</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </details>

      {tourRoom && (
        <div className="tour">
          <h2>Visite guidée : {tourRoom.name}</h2>
          <p className="muted">
            Ouvrez une œuvre pour montrer votre intérêt, ou passez votre tour — la roue en tiendra compte.
          </p>
          <div className="grid">
            {tourExhibits.map((e) => (
              <div key={e.id} className="tour-item">
                <ExhibitCard exhibit={e} />
                <button
                  className="btn secondary"
                  disabled={skipped.has(e.id)}
                  onClick={() => skipExhibit(e.id, tourRoom.id)}
                >
                  {skipped.has(e.id) ? 'Passé' : 'Passer ce souvenir'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="roulette-footer">
        Envie d'un défi ? <Link to="/croupier">Affrontez le croupier dans « Vrai ou Futur ? »</Link>
        {' '}— vous avez {chips} jeton{chips !== 1 ? 's' : ''}.
      </p>
    </section>
  )
}
