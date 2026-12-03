import { describe, expect, it } from 'vitest'
import { isFavourite, toggleFavourite } from '../favourites.js'
import { addRecent } from '../recent.js'

describe('toggleFavourite', () => {
  it('adds an id that is not yet in the list', () => {
    expect(toggleFavourite([], 'a')).toEqual(['a'])
    expect(toggleFavourite(['a'], 'b')).toEqual(['a', 'b'])
  })

  it('removes an id that is already in the list', () => {
    expect(toggleFavourite(['a', 'b'], 'a')).toEqual(['b'])
  })

  it('never mutates the input array', () => {
    const ids = ['a']
    toggleFavourite(ids, 'b')
    expect(ids).toEqual(['a'])
  })
})

describe('isFavourite', () => {
  it('reports membership correctly', () => {
    expect(isFavourite(['a', 'b'], 'a')).toBe(true)
    expect(isFavourite(['a', 'b'], 'c')).toBe(false)
    expect(isFavourite([], 'a')).toBe(false)
  })
})

describe('addRecent', () => {
  it('puts the new id first', () => {
    expect(addRecent([], 'a')).toEqual(['a'])
    expect(addRecent(['a'], 'b')).toEqual(['b', 'a'])
  })

  it('de-duplicates — re-viewing an exhibit moves it to the front instead of repeating it', () => {
    expect(addRecent(['a', 'b', 'c'], 'b')).toEqual(['b', 'a', 'c'])
  })

  it('caps at max entries', () => {
    expect(addRecent(['a', 'b', 'c'], 'd', 3)).toEqual(['d', 'a', 'b'])
  })

  it('never mutates the input array', () => {
    const ids = ['a']
    addRecent(ids, 'b')
    expect(ids).toEqual(['a'])
  })
})
