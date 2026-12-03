import { describe, expect, it } from 'vitest'
import { landingRotation, mod360 } from '../wheel.js'

// The pointer is fixed at 12 o'clock. After rotating the wheel by R degrees
// clockwise, the wheel angle under the pointer is (360 - R) mod 360.
const angleUnderPointer = (rotation) => mod360(360 - rotation)

describe('landingRotation', () => {
  it('lands on the target from a wheel at rest', () => {
    const r = landingRotation(0, 100, 4)
    expect(angleUnderPointer(r)).toBeCloseTo(100)
  })

  it('still lands on the target on the 2nd, 3rd... spin (the old bug)', () => {
    let r = 0
    for (const target of [100, 250, 10, 359, 180, 45]) {
      r = landingRotation(r, target, 4)
      expect(angleUnderPointer(r)).toBeCloseTo(target)
    }
  })

  it('always spins forward by at least the requested turns', () => {
    const current = 1234
    const r = landingRotation(current, 77, 4)
    expect(r - current).toBeGreaterThanOrEqual(4 * 360)
    expect(r - current).toBeLessThan(5 * 360)
  })

  it('handles zero turns (reduced motion) without going backwards', () => {
    const r = landingRotation(500, 30, 0)
    expect(r).toBeGreaterThanOrEqual(500)
    expect(angleUnderPointer(r)).toBeCloseTo(30)
  })
})
