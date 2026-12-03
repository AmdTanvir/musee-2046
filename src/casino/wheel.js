// Pure geometry for the Roulette du Destin wheel (tested in test/wheel.test.js).

export const mod360 = (deg) => ((deg % 360) + 360) % 360

/**
 * Absolute rotation that lands the fixed top pointer on `targetMid`
 * (a sector's angle measured clockwise from 12 o'clock), always
 * spinning forward by at least `minTurns` full turns from `current`.
 *
 * Bug this fixes: the old code added (360 - mid) to the *cumulative*
 * rotation, which is only correct while the wheel starts at 0°. From
 * the second spin on, the wheel stopped on the wrong room.
 */
export function landingRotation(current, targetMid, minTurns) {
  const wanted = mod360(360 - targetMid) // where the wheel must end, mod 360
  const delta = mod360(wanted - mod360(current)) // forward distance to get there
  return current + minTurns * 360 + delta
}
