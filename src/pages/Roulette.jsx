import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import rooms from '../data/rooms.json'
import exhibits from '../data/exhibits.json'
import ExhibitCard from '../components/ExhibitCard.jsx'
import CroupierMascot from '../casino/components/CroupierMascot.jsx'
import Collapsible from '../components/Collapsible.jsx'
import Icon from '../components/Icon.jsx'
import { useCasino } from '../casino/CasinoContext.jsx'
import { getObservationCount } from '../casino/bandit.js'
import { playWheelTick } from '../casino/sounds.js'
import { visibleExhibits } from '../casino/secretExhibits.js'
import { landingRotation } from '../casino/wheel.js'
import { useHistory } from '../casino/HistoryContext.jsx'

const SECTOR_COLORS = ['#ffd23f', '#7fd8ff', '#ff6b6b', '#8ad1a1', '#c99bff', '#ffb37f']
const SPIN_DURATION_MS = 4200 // keep in sync with .wheel-svg transition in index.css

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
    // Icon sits on the sector's middle line, 2/3 of the way to the rim.
    const midRad = ((mid - 90) * Math.PI) / 180
    return {
      room,
      path: `M 50 50 L ${x1} ${y1} A 48 48 0 ${largeArc} 1 ${x2} ${y2} Z`,
      mid,
      sweep,
      label: { x: 50 + 33 * Math.cos(midRad), y: 50 + 33 * Math.sin(midRad) },
      color: SECTOR_COLORS[i % SECTOR_COLORS.length],
    }
  })
}

export default function Roulette() {
  const casino = useCasino()
  const history = useHistory()
  const { chips, soundOn, wheelWeights } = casino
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [tourRoomId, setTourRoomId] = useState(null)
  const [skipped, setSkipped] = useState(() => new Set())
  const tickTimer = useRef(null)
  const endTimer = useRef(null)

  // Live bandit estimates (shown in the "Pourquoi ?" panel).
  const weights = wheelWeights()
  // The wheel's drawing is a *snapshot* of those weights, refreshed only
  // when a new spin starts. Bug this fixes: sectors used to be rebuilt on
  // every render, so as soon as the visitor opened or skipped an exhibit
  // the bandit updated, every sector resized under the already-rotated
  // wheel, and the pointer no longer matched the announced room.
  const [wheelSnapshot, setWheelSnapshot] = useState(() => weights)
  const sectors = buildSectors(wheelSnapshot)

  useEffect(() => () => {
    clearTimeout(tickTimer.current)
    clearTimeout(endTimer.current)
  }, [])

  const spin = () => {
    if (spinning) return
    setSpinning(true)
    setTourRoomId(null)
    setSkipped(new Set())

    // Take a fresh snapshot of what the bandit has learned so far, and
    // build the sectors from *that same* snapshot we are about to aim at.
    const snapshot = wheelWeights()
    const freshSectors = buildSectors(snapshot)
    setWheelSnapshot(snapshot)

    const chosenId = casino.spinWheel()
    // Falls back to the first sector rather than crashing if the bandit
    // ever names a room id that isn't one of today's sectors (CasinoContext
    // now guards against stale/mismatched persisted state, but this is
    // cheap insurance against any future or unforeseen mismatch too).
    const chosen = freshSectors.find((s) => s.room.id === chosenId) ?? freshSectors[0]
    // Land somewhere inside the sector (not always dead-centre) so it
    // feels like a real wheel, but keep clear of the borders.
    const jitter = (Math.random() - 0.5) * chosen.sweep * 0.6
    const reduced = prefersReducedMotion()
    const turns = reduced ? 0 : 4 + Math.floor(Math.random() * 2)

    setRotation((r) => landingRotation(r, chosen.mid + jitter, turns))

    if (!reduced && soundOn) {
      // Ticks slow down like the wheel does.
      let ticks = 0
      const tick = () => {
        playWheelTick()
        ticks += 1
        if (ticks < 22) tickTimer.current = setTimeout(tick, 60 + ticks * ticks * 0.9)
      }
      tick()
    }

    endTimer.current = setTimeout(() => {
      clearTimeout(tickTimer.current)
      setSpinning(false)
      // chosen.room.id, not chosenId: if the fallback above ever kicked
      // in, the wheel visually lands on `chosen`'s sector, so the
      // announced room and guided tour must match that, not the
      // (possibly invalid) id the bandit originally returned.
      setTourRoomId(chosen.room.id)
      history?.record({ type: 'spin', roomId: chosen.room.id })
    }, reduced ? 150 : SPIN_DURATION_MS)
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
      <p className="eyebrow">Bienvenue au</p>
      <h1>Casino du Temps</h1>
      <p className="lead">
        Trois tables, un seul principe : aucune mise réelle, et la maison apprend de vous
        pour mieux vous faire découvrir le musée — jamais pour vous piéger.
      </p>

      <nav className="casino-lobby" aria-label="Tables du Casino du Temps">
        <a href="#roue-du-destin" className="lobby-table card">
          <Icon name="roulette" className="lobby-table-icon" size={36} />
          <h2>La Roulette du Destin</h2>
          <p className="muted">Laissez la roue choisir votre prochaine salle.</p>
        </a>
        <Link to="/croupier" className="lobby-table card">
          <Icon name="cards" className="lobby-table-icon" size={36} />
          <h2>Le Croupier</h2>
          <p className="muted">« Vrai ou Futur ? » — un duel de mémoire.</p>
        </Link>
        <Link to="/historique" className="lobby-table card">
          <Icon name="scroll" className="lobby-table-icon" size={36} />
          <h2>Historique</h2>
          <p className="muted">Vos tours de roue, vos manches, votre salle favorite.</p>
        </Link>
      </nav>

      <h2 id="roue-du-destin" className="section-heading">La Roulette du Destin</h2>
      <p className="lead">
        Laissez la roue choisir votre prochaine salle. Elle a l'air de tourner au hasard —
        en réalité, elle apprend peu à peu ce que vous aimez, sans jamais s'enfermer dans
        un seul thème.
      </p>

      <div className="wheel-area">
        <div className={`wheel-scene ${spinning ? 'is-spinning' : ''}`}>
          <div className="wheel-pointer" aria-hidden="true" />
          <div className="wheel-tilt">
            <div className="wheel-rim" aria-hidden="true" />
            <svg
              className="wheel-svg"
              viewBox="0 0 100 100"
              style={{ transform: `rotate(${rotation}deg)` }}
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <radialGradient id="wheel-shine" cx="50%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#fff" stopOpacity=".35" />
                  <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                </radialGradient>
              </defs>
              {sectors.map((s) => (
                <path key={s.room.id} d={s.path} fill={s.color} stroke="#0a0e20" strokeWidth="0.6" />
              ))}
              {sectors.map((s) => s.sweep >= 18 && (
                <text
                  key={`${s.room.id}-label`}
                  x={s.label.x}
                  y={s.label.y}
                  fontSize="8"
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${s.mid} ${s.label.x} ${s.label.y})`}
                >
                  {s.room.icon}
                </text>
              ))}
              <circle cx="50" cy="50" r="48" fill="url(#wheel-shine)" />
              <circle cx="50" cy="50" r="11" fill="#0a0e20" stroke="var(--accent)" strokeWidth="1.8" />
              <circle cx="50" cy="50" r="4" fill="var(--accent)" />
            </svg>
          </div>
          <div className="wheel-shadow" aria-hidden="true" />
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

      <Collapsible className="why-panel" summary="🎙️ Pourquoi cette salle ?">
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
      </Collapsible>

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
