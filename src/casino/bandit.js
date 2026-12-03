/**
 * Thompson Sampling multi-armed bandit — pure functions only, no React,
 * no I/O. The "Roulette du Destin" uses this to quietly learn which
 * rooms a visitor actually cares about, from implicit signals (opening
 * an exhibit, lingering, listening to the audio guide, clicking "J'ai
 * aimé"), while still exploring the other rooms sometimes.
 *
 * Each room is an "arm". Each arm's belief about "will this visitor
 * enjoy this room?" is a Beta(alpha, beta) distribution: alpha counts
 * positive signals, beta counts misses. Beta(1, 1) is a uniform prior
 * (complete uncertainty) — every new visitor starts there.
 *
 * State shape: { armIds: string[], alpha: Record<id, number>, beta: Record<id, number> }
 * All update functions return a NEW state object (no mutation), so the
 * state can live safely in a React useState/localStorage round-trip.
 */

/** A fresh, uninformed belief: Beta(1, 1) for every arm. */
export function createBanditState(armIds) {
  const alpha = {}
  const beta = {}
  for (const id of armIds) {
    alpha[id] = 1
    beta[id] = 1
  }
  return { armIds: [...armIds], alpha, beta }
}

/**
 * Standard normal sample via the Box-Muller transform. `rng` is injectable
 * (defaults to Math.random) purely so tests can use a seeded generator for
 * deterministic assertions.
 */
export function sampleStandardNormal(rng = Math.random) {
  // Avoid log(0): u1 is drawn from (0, 1], excluding 0.
  let u1 = rng()
  while (u1 === 0) u1 = rng()
  const u2 = rng()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

/**
 * Gamma(shape, scale=1) sample via Marsaglia & Tsang (2000) — the
 * standard rejection-sampling method for shape >= 1. Our shape parameters
 * (alpha/beta counts) start at 1 and only ever increase by whole
 * increments, so shape >= 1 always holds for this app's actual usage;
 * for shape < 1 we still handle it correctly via the standard boosting
 * trick (sample Gamma(shape + 1) and compress it with a uniform draw),
 * so the function stays correct as a general-purpose utility too.
 */
export function sampleGamma(shape, rng = Math.random) {
  if (shape < 1) {
    const boosted = sampleGamma(shape + 1, rng)
    const u = rng()
    return boosted * Math.pow(u, 1 / shape)
  }

  const d = shape - 1 / 3
  const c = 1 / Math.sqrt(9 * d)

  for (;;) {
    let x, v
    do {
      x = sampleStandardNormal(rng)
      v = 1 + c * x
    } while (v <= 0)
    v = v * v * v

    const u = rng()
    const x2 = x * x
    if (u < 1 - 0.0331 * x2 * x2) return d * v
    if (Math.log(u) < 0.5 * x2 + d * (1 - v + Math.log(v))) return d * v
  }
}

/** Beta(alpha, beta) sample, built from two independent Gamma draws. */
export function sampleBeta(alpha, beta, rng = Math.random) {
  const x = sampleGamma(alpha, rng)
  const y = sampleGamma(beta, rng)
  return x / (x + y)
}

/**
 * Thompson Sampling's selection rule: draw one Beta sample per arm and
 * pick whichever comes out highest. This is what actually decides which
 * room "wins" a spin — an arm with a lower running average can still
 * win sometimes (exploration), which is the whole point of the method
 * versus always picking the current best mean.
 */
export function selectArm(state, rng = Math.random) {
  let bestId = state.armIds[0]
  let bestSample = -Infinity
  for (const id of state.armIds) {
    const sample = sampleBeta(state.alpha[id], state.beta[id], rng)
    if (sample > bestSample) {
      bestSample = sample
      bestId = id
    }
  }
  return bestId
}

/**
 * Records a binary reward (1 = genuine interest signal, 0 = skipped/no
 * interest) for one arm. Returns a new state — never mutates the input.
 */
export function updateArm(state, armId, reward) {
  const alpha = { ...state.alpha }
  const beta = { ...state.beta }
  if (reward > 0) alpha[armId] = (alpha[armId] ?? 1) + reward
  else beta[armId] = (beta[armId] ?? 1) + 1
  return { ...state, alpha, beta }
}

/**
 * The Beta distribution's mean (alpha / (alpha + beta)) is the model's
 * current best point-estimate of "how likely is this visitor to enjoy
 * this room", normalised across all rooms so they sum to 1. Used both
 * for the wheel's sector sizes and for the "Pourquoi cette salle ?"
 * explainability panel — a deterministic, easy-to-explain number, as
 * opposed to a fresh noisy sample every render.
 */
export function getWeights(state) {
  const means = {}
  let total = 0
  for (const id of state.armIds) {
    const mean = state.alpha[id] / (state.alpha[id] + state.beta[id])
    means[id] = mean
    total += mean
  }
  const weights = {}
  for (const id of state.armIds) {
    weights[id] = total > 0 ? means[id] / total : 1 / state.armIds.length
  }
  return weights
}

/**
 * How confident is the model about an arm? A simple, intuitive proxy:
 * total observations (alpha + beta - 2, since both start at 1). Low
 * count = still mostly exploring; high count = mostly exploiting what
 * it has learned. Shown in the explainability panel.
 */
export function getObservationCount(state, armId) {
  return state.alpha[armId] + state.beta[armId] - 2
}
