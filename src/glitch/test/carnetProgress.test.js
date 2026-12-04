import { afterEach, describe, expect, it } from 'vitest'
import {
  emptyProgress,
  isFound,
  isHintUnlocked,
  loadProgress,
  markFound,
  saveProgress,
  unlockHint,
} from '../carnetProgress.js'

describe('markFound', () => {
  it('adds a new anomaly id and reports it was awarded', () => {
    const { progress, awarded } = markFound(emptyProgress(), 'jwst-year')
    expect(progress.found).toEqual(['jwst-year'])
    expect(awarded).toBe(true)
  })

  it('is idempotent: finding the same anomaly twice never duplicates it or re-awards', () => {
    const first = markFound(emptyProgress(), 'jwst-year')
    const second = markFound(first.progress, 'jwst-year')
    expect(second.progress.found).toEqual(['jwst-year'])
    expect(second.awarded).toBe(false)
  })

  it('never mutates the input progress object', () => {
    const progress = emptyProgress()
    markFound(progress, 'jwst-year')
    expect(progress.found).toEqual([])
  })
})

describe('unlockHint', () => {
  it('unlocks a hint and reports it was spent', () => {
    const { progress, spent } = unlockHint(emptyProgress(), 'jwst-year')
    expect(progress.hintsUnlocked).toEqual(['jwst-year'])
    expect(spent).toBe(true)
  })

  it('is idempotent: unlocking twice never charges twice', () => {
    const first = unlockHint(emptyProgress(), 'jwst-year')
    const second = unlockHint(first.progress, 'jwst-year')
    expect(second.progress.hintsUnlocked).toEqual(['jwst-year'])
    expect(second.spent).toBe(false)
  })
})

describe('isFound / isHintUnlocked', () => {
  it('report membership correctly', () => {
    const progress = { found: ['a'], hintsUnlocked: ['b'] }
    expect(isFound(progress, 'a')).toBe(true)
    expect(isFound(progress, 'z')).toBe(false)
    expect(isHintUnlocked(progress, 'b')).toBe(true)
    expect(isHintUnlocked(progress, 'z')).toBe(false)
  })
})

// This project's vitest config runs in plain Node (no jsdom — see
// vitest.config.js), so these tests stand in a minimal fake
// localStorage themselves rather than pulling in a jsdom dependency
// just for two functions that only ever call getItem/setItem.
describe('localStorage tolerance', () => {
  const originalLocalStorage = globalThis.localStorage

  afterEach(() => {
    globalThis.localStorage = originalLocalStorage
  })

  it('loadProgress falls back to empty when localStorage throws', () => {
    globalThis.localStorage = {
      getItem() { throw new Error('blocked') },
    }
    expect(loadProgress()).toEqual(emptyProgress())
  })

  it('loadProgress falls back to empty when the stored value is invalid JSON', () => {
    globalThis.localStorage = {
      getItem: () => '{not valid json',
    }
    expect(loadProgress()).toEqual(emptyProgress())
  })

  it('loadProgress falls back to empty when the stored value has the wrong shape', () => {
    globalThis.localStorage = {
      getItem: () => JSON.stringify({ found: 'not-an-array' }),
    }
    expect(loadProgress()).toEqual(emptyProgress())
  })

  it('saveProgress never throws even if localStorage is unavailable', () => {
    globalThis.localStorage = {
      setItem() { throw new Error('quota exceeded') },
    }
    expect(() => saveProgress({ found: ['a'], hintsUnlocked: [] })).not.toThrow()
  })

  it('round-trips through a working localStorage', () => {
    const store = {}
    globalThis.localStorage = {
      getItem: (key) => store[key] ?? null,
      setItem: (key, value) => { store[key] = value },
    }
    const progress = { found: ['jwst-year'], hintsUnlocked: ['footer-clock'] }
    saveProgress(progress)
    expect(loadProgress()).toEqual(progress)
  })
})
