import { describe, expect, it } from 'vitest'
import {
  createBanditState,
  getObservationCount,
  getWeights,
  sampleBeta,
  sampleGamma,
  sampleStandardNormal,
  selectArm,
  updateArm,
} from '../bandit.js'

// A tiny seeded PRNG (mulberry32) so statistical tests are deterministic —
// no reliance on Math.random, no flaky CI runs.
function seededRng(seed) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('createBanditState', () => {
  it('starts every arm at Beta(1, 1) — a uniform, uninformed prior', () => {
    const state = createBanditState(['a', 'b', 'c'])
    for (const id of state.armIds) {
      expect(state.alpha[id]).toBe(1)
      expect(state.beta[id]).toBe(1)
    }
  })

  it('does not share array/object references with the input', () => {
    const ids = ['a', 'b']
    const state = createBanditState(ids)
    ids.push('c')
    expect(state.armIds).toEqual(['a', 'b'])
  })
})

describe('sampleStandardNormal', () => {
  it('produces different values across calls with a varying rng', () => {
    const rng = seededRng(42)
    const a = sampleStandardNormal(rng)
    const b = sampleStandardNormal(rng)
    expect(a).not.toBe(b)
  })

  it('is roughly centred on 0 over many samples', () => {
    const rng = seededRng(7)
    let sum = 0
    const n = 5000
    for (let i = 0; i < n; i++) sum += sampleStandardNormal(rng)
    expect(Math.abs(sum / n)).toBeLessThan(0.1)
  })
})

describe('sampleGamma', () => {
  it('only ever returns positive values', () => {
    const rng = seededRng(1)
    for (let i = 0; i < 500; i++) {
      expect(sampleGamma(3, rng)).toBeGreaterThan(0)
    }
  })

  it('has a mean close to its shape parameter (scale=1) over many samples', () => {
    const rng = seededRng(99)
    const shape = 5
    let sum = 0
    const n = 8000
    for (let i = 0; i < n; i++) sum += sampleGamma(shape, rng)
    expect(sum / n).toBeGreaterThan(shape * 0.85)
    expect(sum / n).toBeLessThan(shape * 1.15)
  })

  it('handles shape < 1 via the boosting trick without throwing', () => {
    const rng = seededRng(3)
    expect(() => sampleGamma(0.5, rng)).not.toThrow()
    expect(sampleGamma(0.5, rng)).toBeGreaterThan(0)
  })
})

describe('sampleBeta', () => {
  it('always returns a value in [0, 1]', () => {
    const rng = seededRng(11)
    for (let i = 0; i < 1000; i++) {
      const v = sampleBeta(2, 5, rng)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it('skews toward 1 when alpha >> beta, and toward 0 when beta >> alpha', () => {
    const rng = seededRng(5)
    let highAlphaSum = 0
    let highBetaSum = 0
    const n = 4000
    for (let i = 0; i < n; i++) {
      highAlphaSum += sampleBeta(50, 2, rng)
      highBetaSum += sampleBeta(2, 50, rng)
    }
    expect(highAlphaSum / n).toBeGreaterThan(0.8)
    expect(highBetaSum / n).toBeLessThan(0.2)
  })
})

describe('updateArm', () => {
  it('increments alpha on a positive reward, leaves other arms untouched', () => {
    const state = createBanditState(['sante', 'espace'])
    const next = updateArm(state, 'sante', 1)
    expect(next.alpha.sante).toBe(2)
    expect(next.beta.sante).toBe(1)
    expect(next.alpha.espace).toBe(1)
    expect(next.beta.espace).toBe(1)
  })

  it('increments beta on a zero reward (a miss)', () => {
    const state = createBanditState(['sante'])
    const next = updateArm(state, 'sante', 0)
    expect(next.alpha.sante).toBe(1)
    expect(next.beta.sante).toBe(2)
  })

  it('never mutates the state object passed in (pure function)', () => {
    const state = createBanditState(['sante'])
    const snapshotAlpha = { ...state.alpha }
    updateArm(state, 'sante', 1)
    expect(state.alpha).toEqual(snapshotAlpha)
  })
})

describe('selectArm', () => {
  it('only ever returns a known arm id', () => {
    const state = createBanditState(['a', 'b', 'c'])
    const rng = seededRng(21)
    for (let i = 0; i < 100; i++) {
      expect(state.armIds).toContain(selectArm(state, rng))
    }
  })

  it('learns: an arm with many more positive rewards wins far more often', () => {
    let state = createBanditState(['good', 'bad'])
    for (let i = 0; i < 20; i++) state = updateArm(state, 'good', 1)
    for (let i = 0; i < 20; i++) state = updateArm(state, 'bad', 0)

    const rng = seededRng(2024)
    let goodWins = 0
    const trials = 500
    for (let i = 0; i < trials; i++) {
      if (selectArm(state, rng) === 'good') goodWins++
    }
    // Not a hard 100% — Thompson Sampling keeps *some* exploration — but
    // it should dominate heavily after this much evidence.
    expect(goodWins / trials).toBeGreaterThan(0.9)
  })

  it('still occasionally explores a weaker arm instead of always exploiting', () => {
    let state = createBanditState(['good', 'ok'])
    for (let i = 0; i < 8; i++) state = updateArm(state, 'good', 1)
    for (let i = 0; i < 3; i++) state = updateArm(state, 'ok', 1)
    for (let i = 0; i < 2; i++) state = updateArm(state, 'ok', 0)

    const rng = seededRng(55)
    let okWins = 0
    const trials = 500
    for (let i = 0; i < trials; i++) {
      if (selectArm(state, rng) === 'ok') okWins++
    }
    expect(okWins).toBeGreaterThan(0)
  })
})

describe('getWeights', () => {
  it('returns weights that sum to (approximately) 1', () => {
    const state = createBanditState(['a', 'b', 'c', 'd'])
    const weights = getWeights(state)
    const total = Object.values(weights).reduce((s, w) => s + w, 0)
    expect(total).toBeCloseTo(1, 5)
  })

  it('gives equal weight to arms with identical history', () => {
    const state = createBanditState(['a', 'b'])
    const weights = getWeights(state)
    expect(weights.a).toBeCloseTo(weights.b, 5)
  })

  it('gives more weight to an arm with a better track record', () => {
    let state = createBanditState(['a', 'b'])
    state = updateArm(state, 'a', 1)
    state = updateArm(state, 'a', 1)
    state = updateArm(state, 'a', 1)
    state = updateArm(state, 'b', 0)
    const weights = getWeights(state)
    expect(weights.a).toBeGreaterThan(weights.b)
  })
})

describe('getObservationCount', () => {
  it('is 0 for a fresh arm and grows with each update', () => {
    let state = createBanditState(['a'])
    expect(getObservationCount(state, 'a')).toBe(0)
    state = updateArm(state, 'a', 1)
    expect(getObservationCount(state, 'a')).toBe(1)
    state = updateArm(state, 'a', 0)
    expect(getObservationCount(state, 'a')).toBe(2)
  })
})
