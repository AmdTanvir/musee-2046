/**
 * Le Mémographe — pure simulation of the "indice d'oubli" (forgetting
 * index, 0–100) that the device would measure. No React, no timers:
 * every function here is a pure state transform, seeded, so tests are
 * fully deterministic.
 *
 * The model combines three real phenomena rather than random jumps:
 *
 * 1. A slow cycle (`cyclePhase`) standing in for the museum's daily
 *    rhythm — quieter overnight, busier mid-afternoon, which genuinely
 *    changes how fast a shared memory fades (fewer visitors talking
 *    about an exhibit = faster collective forgetting). For a live demo
 *    this period is compressed to ~3 minutes (see CYCLE_PERIOD_MS) —
 *    a real device would use a true 24h period; that's the one place
 *    this simulation takes artistic licence, and it's documented here
 *    rather than hidden.
 * 2. Mean-reverting noise, an Ornstein–Uhlenbeck process (`ouStep`):
 *    the value drifts gently, pulled back towards a moving baseline
 *    (the cycle) rather than wandering off or jumping — this is what
 *    makes consecutive readings look like a real sensor, not dice
 *    rolls.
 * 3. Occasional spikes (`spike`) that decay exponentially — a sudden
 *    event (a school group leaving all at once, a noisy visit) that
 *    fades out over several seconds rather than vanishing instantly.
 *
 * Thresholds use hysteresis (see getThresholdLevel) so the state never
 * flickers normal/vigilance/alerte back and forth right at a boundary.
 */

export const MIN_VALUE = 0
export const MAX_VALUE = 100

// Hysteresis bands: entering a level needs a higher value than leaving
// it, so a value hovering near a boundary doesn't flap between states.
export const VIGILANCE_ENTER = 60
export const VIGILANCE_EXIT = 50
export const ALERTE_ENTER = 80
export const ALERTE_EXIT = 70

const CYCLE_PERIOD_MS = 3 * 60 * 1000 // compressed "day" for a live demo
const CYCLE_AMPLITUDE = 12
const BASELINE = 38 // the OU process's resting mean, before the cycle offset

const OU_THETA = 0.12 // mean-reversion strength
const OU_SIGMA = 1.6 // noise scale per step

const SPIKE_CHANCE_PER_TICK = 0.015 // ~once every ~65 one-second ticks on average
const SPIKE_MIN_MAGNITUDE = 18
const SPIKE_MAX_MAGNITUDE = 38
const SPIKE_DECAY_PER_SECOND = 0.75 // exponential decay factor per second

/** A small, seeded PRNG (mulberry32) — deterministic, no dependency. */
export function createRng(seed) {
  let a = seed >>> 0
  return function rng() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function clamp(value, min = MIN_VALUE, max = MAX_VALUE) {
  return Math.min(max, Math.max(min, value))
}

/** One Ornstein–Uhlenbeck step: drifts `value` towards `mean`. */
export function ouStep(value, mean, dtSeconds, rng, theta = OU_THETA, sigma = OU_SIGMA) {
  // Box-Muller for a standard normal sample, scaled into the OU step.
  const u1 = Math.max(rng(), 1e-9)
  const u2 = rng()
  const noise = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  const drift = theta * (mean - value) * dtSeconds
  const diffusion = sigma * Math.sqrt(dtSeconds) * noise
  return value + drift + diffusion
}

function cycleOffset(elapsedMs) {
  const phase = (elapsedMs % CYCLE_PERIOD_MS) / CYCLE_PERIOD_MS
  return Math.sin(phase * Math.PI * 2) * CYCLE_AMPLITUDE
}

/** A fresh simulation, ready to tick. */
export function createSignalState(seed = Date.now()) {
  return {
    seed,
    rngState: seed >>> 0,
    elapsedMs: 0,
    value: BASELINE,
    spike: { active: false, magnitude: 0 },
    level: 'normal',
  }
}

/**
 * Advances the simulation by `dtMs` milliseconds. Pure: the same state
 * + dtMs + the internal rng sequence always produces the same result,
 * which is what makes this testable without mocking time.
 */
export function stepSignal(state, dtMs) {
  const rng = createRng(state.rngState)
  const dtSeconds = dtMs / 1000
  const elapsedMs = state.elapsedMs + dtMs
  const mean = BASELINE + cycleOffset(elapsedMs)

  let base = ouStep(state.value - (state.spike.active ? state.spike.magnitude : 0), mean, dtSeconds, rng)

  let spike = state.spike
  if (spike.active) {
    const decayed = spike.magnitude * Math.pow(SPIKE_DECAY_PER_SECOND, dtSeconds)
    spike = decayed > 0.5 ? { active: true, magnitude: decayed } : { active: false, magnitude: 0 }
  } else if (rng() < SPIKE_CHANCE_PER_TICK) {
    spike = { active: true, magnitude: SPIKE_MIN_MAGNITUDE + rng() * (SPIKE_MAX_MAGNITUDE - SPIKE_MIN_MAGNITUDE) }
  }

  const value = clamp(base + (spike.active ? spike.magnitude : 0))
  // Advance the rng state deterministically for the next call, instead
  // of re-seeding from the same point every tick.
  const nextRngState = Math.floor(rng() * 4294967296)

  return {
    seed: state.seed,
    rngState: nextRngState,
    elapsedMs,
    value,
    spike,
    level: getThresholdLevel(state.level, value),
  }
}

/** Hysteresis: entering a level requires a higher value than leaving it. */
export function getThresholdLevel(prevLevel, value) {
  if (value >= ALERTE_ENTER) return 'alerte'
  if (prevLevel === 'alerte') {
    return value < ALERTE_EXIT ? (value < VIGILANCE_EXIT ? 'normal' : 'vigilance') : 'alerte'
  }
  if (prevLevel === 'vigilance') {
    return value < VIGILANCE_EXIT ? 'normal' : 'vigilance'
  }
  return value >= VIGILANCE_ENTER ? 'vigilance' : 'normal'
}

/**
 * "Simuler un dépassement": pins the value above the alerte threshold
 * and updates the level immediately (not waiting for the next tick),
 * as if a real sensor had just measured a sharp spike.
 */
export function forceExceedance(state) {
  const value = ALERTE_ENTER + 5
  return {
    ...state,
    value,
    spike: { active: true, magnitude: 15 },
    level: getThresholdLevel(state.level, value),
  }
}

export function resetSignal(seed = Date.now()) {
  return createSignalState(seed)
}
