// Casino sound effects generated with the Web Audio API — no audio
// files at all, so this costs nothing extra on page weight (eco-design).
// Off by default; call sites are expected to check the `soundOn`
// preference from CasinoContext before calling any of these.
let ctx = null

function getContext() {
  const Ctor = window.AudioContext || window.webkitAudioContext
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  // Browsers suspend new AudioContexts until a user gesture — every call
  // here already happens from a click handler, so this just resumes it.
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

function tone(freq, duration, { type = 'sine', gain = 0.08, delay = 0 } = {}) {
  const audio = getContext()
  if (!audio) return
  const start = audio.currentTime + delay
  const osc = audio.createOscillator()
  const g = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  g.gain.setValueAtTime(gain, start)
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(g)
  g.connect(audio.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

/** A short, bright double-click — chips changing hands. */
export function playChipClink() {
  tone(1100, 0.07, { type: 'triangle', gain: 0.12 })
  tone(1500, 0.06, { type: 'triangle', gain: 0.09, delay: 0.05 })
}

/** One soft tick — used per "notch" while the wheel spins. */
export function playWheelTick() {
  tone(750, 0.025, { type: 'square', gain: 0.05 })
}

/** A small rising flourish — a round won. */
export function playWin() {
  tone(880, 0.1, { type: 'sine', gain: 0.1 })
  tone(1318.5, 0.16, { type: 'sine', gain: 0.1, delay: 0.09 })
}

/** A low, short drop — a round lost (gentle, not harsh). */
export function playLose() {
  tone(260, 0.22, { type: 'sawtooth', gain: 0.07 })
}

/** The Konami-code jackpot flourish. */
export function playJackpot() {
  ;[880, 1108.73, 1318.51, 1760].forEach((freq, i) =>
    tone(freq, 0.18, { type: 'triangle', gain: 0.1, delay: i * 0.09 })
  )
}
