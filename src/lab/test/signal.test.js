import { describe, expect, it } from 'vitest'
import {
  clamp,
  createRng,
  createSignalState,
  forceExceedance,
  getThresholdLevel,
  MAX_VALUE,
  MIN_VALUE,
  ouStep,
  stepSignal,
} from '../signal.js'

describe('createRng', () => {
  it('is deterministic for a given seed', () => {
    const a = createRng(42)
    const b = createRng(42)
    const seqA = Array.from({ length: 5 }, () => a())
    const seqB = Array.from({ length: 5 }, () => b())
    expect(seqA).toEqual(seqB)
  })

  it('produces values in [0, 1)', () => {
    const rng = createRng(7)
    for (let i = 0; i < 100; i++) {
      const v = rng()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
})

describe('clamp', () => {
  it('clamps to the default [0, 100] range', () => {
    expect(clamp(-5)).toBe(MIN_VALUE)
    expect(clamp(150)).toBe(MAX_VALUE)
    expect(clamp(50)).toBe(50)
  })
})

describe('stepSignal determinism', () => {
  it('produces the exact same sequence from the same seed', () => {
    let a = createSignalState(123)
    let b = createSignalState(123)
    for (let i = 0; i < 50; i++) {
      a = stepSignal(a, 1000)
      b = stepSignal(b, 1000)
    }
    expect(a.value).toBeCloseTo(b.value, 10)
    expect(a.level).toBe(b.level)
  })

  it('a different seed produces a different trajectory', () => {
    let a = createSignalState(1)
    let b = createSignalState(2)
    for (let i = 0; i < 20; i++) {
      a = stepSignal(a, 1000)
      b = stepSignal(b, 1000)
    }
    expect(a.value).not.toBeCloseTo(b.value, 6)
  })
})

describe('stepSignal stays in range', () => {
  it('never leaves [0, 100] over a long run', () => {
    let state = createSignalState(99)
    for (let i = 0; i < 2000; i++) {
      state = stepSignal(state, 1000)
      expect(state.value).toBeGreaterThanOrEqual(MIN_VALUE)
      expect(state.value).toBeLessThanOrEqual(MAX_VALUE)
    }
  })
})

describe('ouStep mean reversion', () => {
  it('pulls a far-off value back towards the mean over many steps', () => {
    const rng = createRng(55)
    let value = 95
    const mean = 38
    for (let i = 0; i < 500; i++) {
      value = ouStep(value, mean, 1, rng)
    }
    // Started 57 away from the mean; should have reverted substantially.
    expect(Math.abs(value - mean)).toBeLessThan(20)
  })
})

describe('spike decay', () => {
  it('an active spike magnitude decreases monotonically over time', () => {
    let state = forceExceedance(createSignalState(10))
    const magnitudes = [state.spike.magnitude]
    for (let i = 0; i < 20; i++) {
      state = stepSignal(state, 1000)
      magnitudes.push(state.spike.active ? state.spike.magnitude : 0)
    }
    for (let i = 1; i < magnitudes.length; i++) {
      expect(magnitudes[i]).toBeLessThanOrEqual(magnitudes[i - 1] + 1e-9)
    }
  })
})

describe('getThresholdLevel hysteresis', () => {
  it('enters vigilance at 60 and alerte at 80', () => {
    expect(getThresholdLevel('normal', 59)).toBe('normal')
    expect(getThresholdLevel('normal', 60)).toBe('vigilance')
    expect(getThresholdLevel('vigilance', 80)).toBe('alerte')
  })

  it('does not flap back to normal just under the entry threshold', () => {
    // Entered vigilance at >=60; a value of 55 is below the entry
    // threshold but above the lower exit threshold (50) — must stay.
    expect(getThresholdLevel('vigilance', 55)).toBe('vigilance')
  })

  it('only exits vigilance once clearly below the exit threshold', () => {
    expect(getThresholdLevel('vigilance', 49)).toBe('normal')
  })

  it('only exits alerte down to vigilance, not straight to normal, unless low enough', () => {
    expect(getThresholdLevel('alerte', 75)).toBe('alerte') // still above exit (70)
    expect(getThresholdLevel('alerte', 65)).toBe('vigilance') // below 70, above 50
    expect(getThresholdLevel('alerte', 40)).toBe('normal') // below both exits
  })
})

describe('forceExceedance', () => {
  it('reaches alerte immediately, regardless of current level', () => {
    const forced = forceExceedance(createSignalState(1))
    expect(forced.level).toBe('alerte')
    expect(forced.value).toBeGreaterThanOrEqual(80)
  })
})
