import { describe, expect, it } from 'vitest'
import { summarize } from '../historyStats.js'

const rooms = [{ id: 'energie' }, { id: 'climat' }]

describe('summarize', () => {
  it('returns all zeros / null for no events', () => {
    expect(summarize([], rooms)).toEqual({
      totalSpins: 0, totalRounds: 0, wins: 0, losses: 0, winRate: null, favoriteRoom: null,
    })
  })

  it('counts spins and rounds separately', () => {
    const events = [
      { type: 'spin', roomId: 'energie' },
      { type: 'round', roomId: 'climat', result: 'win' },
      { type: 'round', roomId: 'climat', result: 'loss' },
    ]
    const result = summarize(events, rooms)
    expect(result.totalSpins).toBe(1)
    expect(result.totalRounds).toBe(2)
    expect(result.wins).toBe(1)
    expect(result.losses).toBe(1)
    expect(result.winRate).toBe(50)
  })

  it('finds the most-visited room as favourite, across both event types', () => {
    const events = [
      { type: 'spin', roomId: 'energie' },
      { type: 'spin', roomId: 'energie' },
      { type: 'round', roomId: 'climat', result: 'win' },
    ]
    expect(summarize(events, rooms).favoriteRoom).toEqual({ id: 'energie' })
  })

  it('never throws on an unknown room id (just omits it from favourite lookup)', () => {
    const events = [{ type: 'spin', roomId: 'does-not-exist' }]
    expect(summarize(events, rooms).favoriteRoom).toBeNull()
  })
})
