import { describe, expect, it } from 'vitest'
import {
  createCroupierState,
  decideBluff,
  getBluffRate,
  getCroupierLine,
  getGiftLine,
  getMastery,
  getOutcomeKey,
  pickWeakestRoom,
  resolveRound,
  updateCroupierState,
} from '../croupier.js'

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

const ROOMS = ['sante', 'energie', 'climat']

describe('createCroupierState', () => {
  it('starts with no opinion (mastery 0.5) on every room and type', () => {
    const state = createCroupierState(ROOMS)
    for (const room of ROOMS) {
      expect(getMastery(state, room, 'real')).toBeCloseTo(0.5, 5)
      expect(getMastery(state, room, 'future')).toBeCloseTo(0.5, 5)
    }
  })
})

describe('updateCroupierState / getMastery', () => {
  it('raises mastery after correct answers, lowers it after wrong ones', () => {
    let state = createCroupierState(ROOMS)
    const before = getMastery(state, 'sante', 'real')

    state = updateCroupierState(state, 'sante', 'real', true)
    state = updateCroupierState(state, 'sante', 'real', true)
    const afterWins = getMastery(state, 'sante', 'real')
    expect(afterWins).toBeGreaterThan(before)

    state = updateCroupierState(state, 'sante', 'real', false)
    state = updateCroupierState(state, 'sante', 'real', false)
    state = updateCroupierState(state, 'sante', 'real', false)
    const afterLosses = getMastery(state, 'sante', 'real')
    expect(afterLosses).toBeLessThan(afterWins)
  })

  it('tracks room and type independently', () => {
    let state = createCroupierState(ROOMS)
    state = updateCroupierState(state, 'sante', 'real', true)
    state = updateCroupierState(state, 'sante', 'real', true)
    state = updateCroupierState(state, 'sante', 'real', true)
    // 'energie' room untouched, but 'real' type was boosted via 'sante' —
    // so energie+real should be higher than energie+future.
    expect(getMastery(state, 'energie', 'real')).toBeGreaterThan(getMastery(state, 'energie', 'future'))
  })

  it('does not mutate the input state', () => {
    const state = createCroupierState(ROOMS)
    const snapshot = JSON.parse(JSON.stringify(state))
    updateCroupierState(state, 'sante', 'real', true)
    expect(state).toEqual(snapshot)
  })
})

describe('getBluffRate', () => {
  it('stays within the [0.15, 0.85] fairness bounds even at the extremes', () => {
    let masteredState = createCroupierState(ROOMS)
    for (let i = 0; i < 50; i++) masteredState = updateCroupierState(masteredState, 'sante', 'real', true)
    expect(getBluffRate(masteredState, 'sante', 'real')).toBeLessThanOrEqual(0.85)

    let strugglingState = createCroupierState(ROOMS)
    for (let i = 0; i < 50; i++) strugglingState = updateCroupierState(strugglingState, 'sante', 'real', false)
    expect(getBluffRate(strugglingState, 'sante', 'real')).toBeGreaterThanOrEqual(0.15)
  })

  it('bluffs more where the player has shown mastery than where they have not', () => {
    let state = createCroupierState(ROOMS)
    for (let i = 0; i < 10; i++) state = updateCroupierState(state, 'sante', 'real', true)
    for (let i = 0; i < 10; i++) state = updateCroupierState(state, 'climat', 'real', false)

    expect(getBluffRate(state, 'sante', 'real')).toBeGreaterThan(getBluffRate(state, 'climat', 'real'))
  })
})

describe('pickWeakestRoom', () => {
  it('only ever returns a known room id', () => {
    const state = createCroupierState(ROOMS)
    const rng = seededRng(3)
    for (let i = 0; i < 50; i++) {
      expect(ROOMS).toContain(pickWeakestRoom(state, ROOMS, rng))
    }
  })

  it('favours a room the player struggles in, most of the time', () => {
    let state = createCroupierState(ROOMS)
    for (let i = 0; i < 15; i++) state = updateCroupierState(state, 'sante', 'real', true)
    for (let i = 0; i < 15; i++) state = updateCroupierState(state, 'climat', 'real', false)

    const rng = seededRng(12)
    let climatPicks = 0
    const trials = 300
    for (let i = 0; i < trials; i++) {
      if (pickWeakestRoom(state, ROOMS, rng) === 'climat') climatPicks++
    }
    expect(climatPicks / trials).toBeGreaterThan(0.5)
  })
})

describe('resolveRound', () => {
  it('player wins when their bluff-call matches reality', () => {
    expect(resolveRound(true, true)).toBe(true) // croupier bluffed, player said "il bluffe"
    expect(resolveRound(false, false)).toBe(true) // croupier honest, player said "il dit vrai"
  })

  it('player loses when their call is wrong', () => {
    expect(resolveRound(true, false)).toBe(false)
    expect(resolveRound(false, true)).toBe(false)
  })
})

describe('getOutcomeKey', () => {
  it('maps every (isBluffing, playerWon) combination to the right dialogue bucket', () => {
    expect(getOutcomeKey(true, true)).toBe('bluffCaught')
    expect(getOutcomeKey(true, false)).toBe('bluffSucceeded')
    expect(getOutcomeKey(false, true)).toBe('truthBelieved')
    expect(getOutcomeKey(false, false)).toBe('truthDoubted')
  })
})

describe('getCroupierLine / getGiftLine', () => {
  it('always returns a non-empty string for every known outcome', () => {
    const rng = seededRng(1)
    for (const key of ['bluffCaught', 'bluffSucceeded', 'truthBelieved', 'truthDoubted']) {
      const line = getCroupierLine(key, rng)
      expect(typeof line).toBe('string')
      expect(line.length).toBeGreaterThan(0)
    }
  })

  it('falls back gracefully for an unknown outcome key', () => {
    expect(() => getCroupierLine('not-a-real-outcome')).not.toThrow()
  })

  it('gift line is always a non-empty string', () => {
    const rng = seededRng(9)
    const line = getGiftLine(rng)
    expect(typeof line).toBe('string')
    expect(line.length).toBeGreaterThan(0)
  })
})

describe('decideBluff', () => {
  it('returns a boolean', () => {
    const state = createCroupierState(ROOMS)
    const rng = seededRng(4)
    expect(typeof decideBluff(state, 'sante', 'real', rng)).toBe('boolean')
  })
})
