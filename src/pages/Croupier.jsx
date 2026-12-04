import { useState } from 'react'
import { Link } from 'react-router-dom'
import exhibits from '../data/exhibits.json'
import rooms from '../data/rooms.json'
import CroupierMascot from '../casino/components/CroupierMascot.jsx'
import { useCasino } from '../casino/CasinoContext.jsx'
import { playChipClink, playLose, playWin } from '../casino/sounds.js'
import { visibleExhibits } from '../casino/secretExhibits.js'
import { useToast } from '../toast/ToastContext.jsx'
import { useHistory } from '../casino/HistoryContext.jsx'

// Module-level, not component state: the "AI line unavailable" notice
// should only ever appear once per session, even across remounts of
// this page — otherwise, in the (common) case where no API key is
// configured, every single round would toast the same non-news.
let hasNotifiedAiFallback = false

// Optional LLM layer: tries the Anthropic-backed /api/croupier route and
// resolves to a line if it returns one, or null otherwise — for ANY
// reason (no key configured server-side, network failure, the route
// not existing at all under plain `npm run dev`, a timeout). The caller
// already has a perfectly good local line showing before this is even
// called, so null here just means "keep what's already on screen".
async function fetchAiLine(context) {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 3500)
    const response = await fetch('/api/croupier', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(context),
      signal: controller.signal,
    })
    clearTimeout(timeoutId)
    if (!response.ok) return null
    const data = await response.json()
    return data?.line || null
  } catch {
    return null
  }
}

function drawCard(casino) {
  const visible = visibleExhibits(exhibits, casino.konamiUnlocked)
  const roomId = casino.pickCroupierRoom(casino.roomIds)
  // Every room currently has several exhibits, but fall back to any
  // visible exhibit rather than crash if a future content edit ever
  // leaves a room momentarily empty.
  const roomExhibits = visible.filter((e) => e.room === roomId)
  const pool = roomExhibits.length > 0 ? roomExhibits : visible
  const exhibit = pool[Math.floor(Math.random() * pool.length)]
  const isBluffing = casino.rollCroupierBluff(roomId, exhibit.type)
  const announcedType = isBluffing
    ? (exhibit.type === 'real' ? 'future' : 'real')
    : exhibit.type
  return { exhibit, roomId, isBluffing, announcedType }
}

export default function Croupier() {
  const casino = useCasino()
  const toast = useToast()
  const history = useHistory()
  const { chips, soundOn } = casino
  const [card, setCard] = useState(() => drawCard(casino))
  const [bet, setBet] = useState(1)
  const [result, setResult] = useState(null) // { playerWon, line, delta, gifted, giftLine }
  const [flipped, setFlipped] = useState(false)

  const room = rooms.find((r) => r.id === card.roomId)

  const newCard = () => {
    setFlipped(false)
    setResult(null)
    setCard(drawCard(casino))
  }

  const bets = (playerBetBluff) => {
    if (result) return // already resolved this card
    const clampedBet = Math.max(1, Math.min(3, bet, chips || 1))
    const outcome = casino.playCroupierRound({
      roomId: card.roomId,
      type: card.exhibit.type,
      isBluffing: card.isBluffing,
      playerBetBluff,
      betAmount: clampedBet,
    })
    setResult(outcome)
    setFlipped(true)
    history?.record({ type: 'round', roomId: card.roomId, result: outcome.playerWon ? 'win' : 'loss' })
    if (soundOn) {
      if (outcome.playerWon) playWin()
      else playLose()
      if (outcome.gifted) setTimeout(playChipClink, 250)
    }

    // Fire-and-forget: if a nicer AI line comes back in time, swap it
    // in; otherwise the local line (already showing) just stays.
    fetchAiLine({
      outcomeKey: outcome.outcomeKey,
      exhibitTitle: card.exhibit.title,
      streak: outcome.streak,
    }).then((aiLine) => {
      if (aiLine) {
        setResult((prev) => (prev ? { ...prev, line: aiLine } : prev))
      } else if (!hasNotifiedAiFallback) {
        hasNotifiedAiFallback = true
        toast.info('Répliques locales du croupier (IA non disponible) — le jeu reste inchangé.')
      }
    })
  }

  const maxBet = Math.max(1, Math.min(3, chips))

  return (
    <section className="croupier-page">
      <p className="eyebrow">Le Casino du Temps</p>
      <h1>Le Croupier bluffe : Vrai ou Futur ?</h1>
      <div className="croupier-intro">
        {/* playerWon = the croupier LOST this round, so it's the "good
            loser" (happy) face; the croupier only looks sly when it wins. */}
        <CroupierMascot mood={result ? (result.playerWon ? 'happy' : 'sly') : 'neutral'} />
        <p className="lead">
          Je tire une carte du musée et je vous annonce ce qu'elle est. Problème :
          je mens parfois. À vous de deviner — « il dit vrai » ou « il bluffe » ?
        </p>
      </div>

      <div className="croupier-card" aria-live="polite">
        <div className={`croupier-card-inner ${flipped ? 'flipped' : ''}`}>
          {/* backface-visibility only hides these VISUALLY — without
              aria-hidden, a screen reader would read both sides
              regardless of flip state. */}
          <div className="croupier-card-front" aria-hidden={flipped}>
            <p className="muted">{room?.icon} {room?.name}</p>
            <h2>{card.exhibit.title}</h2>
            <p className="eyebrow">{card.exhibit.year}</p>
            <p className="croupier-claim">
              « {card.announcedType === 'future' ? 'Ceci vient du futur.' : 'Ceci a vraiment existé.'} »
            </p>
          </div>
          <div className="croupier-card-back" aria-hidden={!flipped}>
            <p className="eyebrow">
              {card.exhibit.year} · {card.exhibit.type === 'future' ? 'Souvenir du futur' : 'Réalité'}
            </p>
            <h2><span aria-hidden="true">{card.exhibit.icon} </span>{card.exhibit.title}</h2>
            <p>{card.exhibit.summary}</p>
            <Link className="btn secondary" to={`/oeuvre/${card.exhibit.id}`}>Voir l'œuvre complète</Link>
          </div>
        </div>
      </div>

      {!result && (
        <div className="croupier-controls">
          <fieldset>
            <legend>Miser combien de jetons ?</legend>
            {[1, 2, 3].map((n) => (
              <label key={n} className="bet-choice">
                <input
                  type="radio"
                  name="bet"
                  value={n}
                  checked={bet === n}
                  disabled={n > maxBet}
                  onChange={() => setBet(n)}
                />
                {n}
              </label>
            ))}
          </fieldset>
          <div className="croupier-actions">
            <button className="btn" onClick={() => bets(false)} disabled={chips < 1}>
              Il dit vrai
            </button>
            <button className="btn secondary" onClick={() => bets(true)} disabled={chips < 1}>
              Il bluffe
            </button>
          </div>
          {chips < 1 && <p className="muted">Plus de jetons pour miser — rouvrez une salle pour en gagner.</p>}
        </div>
      )}

      {result && (
        <div className="croupier-result" role="status">
          <p className={result.playerWon ? 'result-win' : 'result-lose'}>
            {result.playerWon ? '✅ Vous avez gagné' : '❌ Le croupier gagne'} ({result.delta > 0 ? '+' : ''}{result.delta} jeton{Math.abs(result.delta) > 1 ? 's' : ''})
          </p>
          <p className="croupier-line">« {result.line} »</p>
          {result.gifted && (
            <p className="croupier-gift">🎁 {result.giftLine}</p>
          )}
          <button className="btn" onClick={newCard}>Nouvelle carte</button>
        </div>
      )}

      <p className="croupier-footer muted">
        Vous avez {chips} jeton{chips !== 1 ? 's' : ''}. <Link to="/roulette">← Retour au Casino du Temps</Link>
      </p>
    </section>
  )
}
