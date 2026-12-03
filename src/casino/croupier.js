/**
 * The adaptive croupier for "Vrai ou Futur ?" — pure functions, no React.
 * It keeps a running Beta(alpha, beta) belief about the player's skill,
 * tracked on two independent axes: per room, and per exhibit type (real
 * vs future). Reuses bandit.js's Beta/Gamma sampler rather than
 * reimplementing it — same statistical machinery, different use.
 *
 * Two behaviours come out of this model:
 *  (a) which card to draw next — biased toward rooms the player is
 *      weak in, so the game actively teaches rather than just testing;
 *  (b) how often the croupier bluffs about this room/type combo —
 *      bluffs MORE where the player has shown mastery (keeps them on
 *      their toes) and LESS where they're still learning (keeps the
 *      game winnable while they're new to it), aiming the whole
 *      experience at roughly 50/50 — fun, not just hard.
 */
import { sampleBeta } from './bandit.js'

const MIN_BLUFF_RATE = 0.15
const MAX_BLUFF_RATE = 0.85

function freshBeta() {
  return { alpha: 1, beta: 1 }
}

function betaMean(beta) {
  return beta.alpha / (beta.alpha + beta.beta)
}

function updateBeta(beta, correct) {
  return correct
    ? { alpha: beta.alpha + 1, beta: beta.beta }
    : { alpha: beta.alpha, beta: beta.beta + 1 }
}

/** A fresh croupier with no opinion yet about this player. */
export function createCroupierState(roomIds, types = ['real', 'future']) {
  const roomSkill = {}
  for (const id of roomIds) roomSkill[id] = freshBeta()
  const typeSkill = {}
  for (const t of types) typeSkill[t] = freshBeta()
  return { roomSkill, typeSkill }
}

/** Player mastery estimate in [0, 1] for this room+type combination. */
export function getMastery(state, roomId, type) {
  const room = state.roomSkill[roomId] ?? freshBeta()
  const t = state.typeSkill[type] ?? freshBeta()
  return (betaMean(room) + betaMean(t)) / 2
}

/**
 * Picks which room the next card should come from — biased toward rooms
 * where the player's track record is weakest. Implemented by sampling
 * each room's belief with alpha/beta SWAPPED (so a high sample means
 * "player struggles here"), then taking the highest: the same Thompson
 * Sampling mechanic as the roulette bandit, aimed at weakness instead
 * of strength.
 */
export function pickWeakestRoom(state, roomIds, rng = Math.random) {
  let bestId = roomIds[0]
  let bestSample = -Infinity
  for (const id of roomIds) {
    const skill = state.roomSkill[id] ?? freshBeta()
    const weaknessSample = sampleBeta(skill.beta, skill.alpha, rng)
    if (weaknessSample > bestSample) {
      bestSample = weaknessSample
      bestId = id
    }
  }
  return bestId
}

/** Bluff probability for this room+type: rises with mastery, clamped so the game is never guaranteed either way. */
export function getBluffRate(state, roomId, type) {
  const mastery = getMastery(state, roomId, type)
  return MIN_BLUFF_RATE + mastery * (MAX_BLUFF_RATE - MIN_BLUFF_RATE)
}

/** Decides, for this round, whether the croupier actually bluffs. */
export function decideBluff(state, roomId, type, rng = Math.random) {
  return rng() < getBluffRate(state, roomId, type)
}

/**
 * Resolves one round. `isBluffing` = did the croupier lie about the
 * exhibit's type; `playerBetBluff` = did the player bet "Il bluffe".
 * The player wins exactly when their call matches reality.
 */
export function resolveRound(isBluffing, playerBetBluff) {
  return isBluffing === playerBetBluff
}

/** Records the round's outcome into the skill model — returns a new state. */
export function updateCroupierState(state, roomId, type, playerWasCorrect) {
  return {
    roomSkill: { ...state.roomSkill, [roomId]: updateBeta(state.roomSkill[roomId] ?? freshBeta(), playerWasCorrect) },
    typeSkill: { ...state.typeSkill, [type]: updateBeta(state.typeSkill[type] ?? freshBeta(), playerWasCorrect) },
  }
}

// ── Dialogue ────────────────────────────────────────────────────────────
// Four outcomes: did the croupier bluff, and did the player call it right.
const LINES = {
  // Croupier lied, player correctly called "il bluffe" → player wins.
  bluffCaught: [
    'Bien joué… vous commencez à me connaître.',
    'Touché ! Je ferai mieux la prochaine fois.',
    'Un regard averti. Je m’incline, pour cette manche.',
  ],
  // Croupier lied, player believed it → croupier wins.
  bluffSucceeded: [
    'Ha ! Le futur est parfois plus crédible que la réalité, non ?',
    'Un petit mensonge bien placé, et voilà.',
    'Je vous aurai prévenu : ne faites confiance à personne au casino.',
  ],
  // Croupier told the truth, player believed it → player wins.
  truthBelieved: [
    'Exact ! La vérité, parfois, ça suffit.',
    'Bien vu. Je ne bluffais pas, cette fois.',
  ],
  // Croupier told the truth, player doubted it → croupier wins.
  truthDoubted: [
    'Méfiance excessive ! C’était pourtant la vérité.',
    'Vous voyez des bluffs partout… pas cette fois.',
  ],
}

/** Which dialogue bucket applies to this round's outcome. */
export function getOutcomeKey(isBluffing, playerWon) {
  if (isBluffing) return playerWon ? 'bluffCaught' : 'bluffSucceeded'
  return playerWon ? 'truthBelieved' : 'truthDoubted'
}

export function getCroupierLine(outcomeKey, rng = Math.random) {
  const pool = LINES[outcomeKey] ?? ['…']
  return pool[Math.floor(rng() * pool.length)]
}

// A gentle subversion of the house-always-wins trope: if a visitor ever
// hits 0 chips, the croupier tops them up rather than locking them out —
// the point is to keep learning, not to keep losing.
const GIFT_LINES = [
  'Tenez, la maison vous offre un souvenir : +3 jetons. On n’abandonne personne ici.',
  'Allez, un petit cadeau : +3 jetons de mémoire. Le but, c’est d’apprendre, pas de rester bloqué.',
]

export function getGiftLine(rng = Math.random) {
  return GIFT_LINES[Math.floor(rng() * GIFT_LINES.length)]
}
