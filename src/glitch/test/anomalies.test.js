import { describe, expect, it } from 'vitest'
import { ANOMALIES, KINDS } from '../anomalies.js'
import exhibits from '../../data/exhibits.json'
import rooms from '../../data/rooms.json'

const exhibitIds = new Set(exhibits.map((e) => e.id))
const roomIds = new Set(rooms.map((r) => r.id))
const knownIds = new Set([...exhibitIds, ...roomIds])

describe('ANOMALIES registry integrity', () => {
  it('has exactly 8 entries', () => {
    expect(ANOMALIES).toHaveLength(8)
  })

  it('every id is unique', () => {
    const ids = ANOMALIES.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('every entry has all required fields', () => {
    for (const a of ANOMALIES) {
      expect(typeof a.id).toBe('string')
      expect(a.id.length).toBeGreaterThan(0)
      expect(KINDS).toContain(a.kind)
      expect(typeof a.location).toBe('string')
      expect(a.location.length).toBeGreaterThan(0)
      expect(typeof a.description).toBe('string')
      expect(a.description.length).toBeGreaterThan(0)
      expect(typeof a.intention).toBe('string')
      expect(a.intention.length).toBeGreaterThan(0)
      expect(Array.isArray(a.affectedIds)).toBe(true)
      expect(Array.isArray(a.hints)).toBe(true)
      expect(a.hints).toHaveLength(2)
      for (const hint of a.hints) expect(typeof hint).toBe('string')
      expect(typeof a.quiz).toBe('object')
      expect(typeof a.quiz.question).toBe('string')
      expect(Array.isArray(a.quiz.options)).toBe(true)
      expect(a.quiz.options).toHaveLength(3)
    }
  })

  it('every affected id refers to a real exhibit or room', () => {
    for (const a of ANOMALIES) {
      for (const id of a.affectedIds) {
        expect(knownIds.has(id), `${a.id} references unknown id "${id}"`).toBe(true)
      }
    }
  })

  it('every quiz answer is exactly one of its own options', () => {
    for (const a of ANOMALIES) {
      expect(a.quiz.options).toContain(a.quiz.answer)
    }
  })

  it('covers at least info, narrative, visual, behavioural and audio kinds', () => {
    const kindsUsed = new Set(ANOMALIES.map((a) => a.kind))
    for (const kind of KINDS) expect(kindsUsed.has(kind)).toBe(true)
  })

  it('no hint reveals the literal quiz answer', () => {
    for (const a of ANOMALIES) {
      for (const hint of a.hints) {
        expect(hint.toLowerCase()).not.toContain(a.quiz.answer.toLowerCase())
      }
    }
  })
})
