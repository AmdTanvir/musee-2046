import { ALERTE_ENTER, MAX_VALUE, MIN_VALUE, VIGILANCE_ENTER } from '../signal.js'

const WIDTH = 320
const HEIGHT = 90
const PADDING = 4

function yFor(value) {
  const t = (value - MIN_VALUE) / (MAX_VALUE - MIN_VALUE)
  return HEIGHT - PADDING - t * (HEIGHT - PADDING * 2)
}

// The rolling curve of the last ~2 minutes of readings. Decorative SVG —
// the numeric value is already live text elsewhere, and the trend is
// summarised for screen readers via the sr-only text passed in by the
// caller (see Memographe.jsx), so this itself stays aria-hidden.
export default function Sparkline({ history }) {
  const points = history
    .map((v, i) => {
      const x = PADDING + (i / Math.max(1, history.length - 1)) * (WIDTH - PADDING * 2)
      return `${x.toFixed(1)},${yFor(v).toFixed(1)}`
    })
    .join(' ')

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="memographe-sparkline" aria-hidden="true">
      <line x1={PADDING} y1={yFor(VIGILANCE_ENTER)} x2={WIDTH - PADDING} y2={yFor(VIGILANCE_ENTER)} className="sparkline-threshold sparkline-threshold-vigilance" />
      <line x1={PADDING} y1={yFor(ALERTE_ENTER)} x2={WIDTH - PADDING} y2={yFor(ALERTE_ENTER)} className="sparkline-threshold sparkline-threshold-alerte" />
      <polyline points={points} className="sparkline-line" fill="none" />
    </svg>
  )
}
