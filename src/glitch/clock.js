/**
 * Bug dans la matrice — the footer clock (id: footer-clock in
 * anomalies.js). Pure functions, no Date.now()/timers in here, so the
 * glitch timing itself is fully unit-testable.
 *
 * Every GLITCH_PERIOD_S seconds, a GLITCH_DURATION_S-second window opens
 * during which the displayed clock runs backwards (offset becomes more
 * negative every second, faster than real time advances) instead of
 * forward — then snaps back to the real time once the window closes.
 */

export const GLITCH_PERIOD_S = 45
export const GLITCH_DURATION_S = 4
const BACKWARD_SPEED = 2 // seconds of displayed time lost per real second, during the window

/** Seconds to add to "now" to get the displayed time, given elapsed real seconds since mount. */
export function glitchOffsetSeconds(elapsedSeconds) {
  const phase = elapsedSeconds % GLITCH_PERIOD_S
  if (phase >= GLITCH_DURATION_S) return 0
  return -phase * BACKWARD_SPEED
}

export function isGlitching(elapsedSeconds) {
  return glitchOffsetSeconds(elapsedSeconds) !== 0
}

/** The actual displayed Date, given the real current time and elapsed seconds since mount. */
export function getDisplayedDate(now, elapsedSeconds) {
  return new Date(now.getTime() + glitchOffsetSeconds(elapsedSeconds) * 1000)
}
