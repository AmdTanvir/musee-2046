import { describe, expect, it } from 'vitest'
import { matchesFilter, normalize, parseQuery } from '../query.js'

describe('normalize', () => {
  it('strips accents and lower-cases', () => {
    expect(normalize('Énergie')).toBe('energie')
    expect(normalize('RÉALITÉ')).toBe('realite')
  })
})

describe('parseQuery', () => {
  it('parses "énergie après 2030" into a room + yearMin filter', () => {
    expect(parseQuery('énergie après 2030')).toEqual({
      text: '', room: 'energie', type: null, yearMin: 2030, yearMax: null, yearExact: null,
    })
  })

  it('parses "futur espace" into a room + type filter', () => {
    expect(parseQuery('futur espace')).toEqual({
      text: '', room: 'espace', type: 'future', yearMin: null, yearMax: null, yearExact: null,
    })
  })

  it('parses "santé 2012" into a room + exact-year filter', () => {
    expect(parseQuery('santé 2012')).toEqual({
      text: '', room: 'sante', type: null, yearMin: null, yearMax: null, yearExact: 2012,
    })
  })

  it('parses a year range ("entre 2010 et 2020")', () => {
    const f = parseQuery('entre 2010 et 2020 climat')
    expect(f.yearMin).toBe(2010)
    expect(f.yearMax).toBe(2020)
    expect(f.room).toBe('climat')
  })

  it('parses "avant 2020" as an upper bound', () => {
    expect(parseQuery('avant 2020').yearMax).toBe(2020)
  })

  it('recognises "réel" as the real/past type', () => {
    expect(parseQuery('réel société').type).toBe('real')
  })

  it('leaves unrecognised words as free text', () => {
    expect(parseQuery('intelligence artificielle').text).toBe('intelligence artificielle')
  })

  it('returns an empty, unfiltered object for an empty query', () => {
    expect(parseQuery('')).toEqual({
      text: '', room: null, type: null, yearMin: null, yearMax: null, yearExact: null,
    })
    expect(parseQuery('   ')).toEqual({
      text: '', room: null, type: null, yearMin: null, yearMax: null, yearExact: null,
    })
  })
})

describe('matchesFilter', () => {
  const exhibit = { room: 'energie', type: 'real', year: 2015 }

  it('matches when every set constraint is satisfied', () => {
    expect(matchesFilter(exhibit, { room: 'energie', type: 'real', yearMin: 2010, yearMax: 2020, yearExact: null })).toBe(true)
  })

  it('rejects on a room mismatch', () => {
    expect(matchesFilter(exhibit, { room: 'espace', type: null, yearMin: null, yearMax: null, yearExact: null })).toBe(false)
  })

  it('rejects on a type mismatch', () => {
    expect(matchesFilter(exhibit, { room: null, type: 'future', yearMin: null, yearMax: null, yearExact: null })).toBe(false)
  })

  it('rejects outside a year range', () => {
    expect(matchesFilter(exhibit, { room: null, type: null, yearMin: 2016, yearMax: null, yearExact: null })).toBe(false)
    expect(matchesFilter(exhibit, { room: null, type: null, yearMin: null, yearMax: 2014, yearExact: null })).toBe(false)
  })

  it('rejects on an exact-year mismatch', () => {
    expect(matchesFilter(exhibit, { room: null, type: null, yearMin: null, yearMax: null, yearExact: 2012 })).toBe(false)
  })

  it('matches everything when no constraint is set', () => {
    expect(matchesFilter(exhibit, { room: null, type: null, yearMin: null, yearMax: null, yearExact: null })).toBe(true)
  })
})
