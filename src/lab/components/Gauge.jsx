import { ALERTE_ENTER, MAX_VALUE, MIN_VALUE, VIGILANCE_ENTER } from '../signal.js'

const RADIUS = 80
const CENTER = 100
const STROKE = 16

// Maps a value in [MIN_VALUE, MAX_VALUE] to an angle in [180deg, 360deg]
// (standard math convention, SVG y-down): 180deg points left (value =
// min), 270deg points straight up (the midpoint), 360deg points right
// (value = max) — the classic left-to-right half-circle gauge.
function valueToAngle(value) {
  const t = (value - MIN_VALUE) / (MAX_VALUE - MIN_VALUE)
  return 180 + t * 180
}

function polarPoint(angleDeg, radius) {
  const rad = (angleDeg * Math.PI) / 180
  return [CENTER + radius * Math.cos(rad), CENTER + radius * Math.sin(rad)]
}

function arcPath(fromValue, toValue) {
  const [x1, y1] = polarPoint(valueToAngle(fromValue), RADIUS)
  const [x2, y2] = polarPoint(valueToAngle(toValue), RADIUS)
  const largeArc = toValue - fromValue > 100 ? 1 : 0
  return `M ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${x2} ${y2}`
}

// Purely decorative — the numeric value and level are already rendered
// as real text next to this component (see Memographe.jsx), so the SVG
// itself carries no information a screen reader needs.
export default function Gauge({ value }) {
  const needleAngle = valueToAngle(value)
  const [needleX, needleY] = polarPoint(needleAngle, RADIUS - STROKE)

  return (
    <svg viewBox="0 0 200 110" className="memographe-gauge" aria-hidden="true">
      <path d={arcPath(MIN_VALUE, VIGILANCE_ENTER)} className="gauge-band gauge-band-normal" strokeWidth={STROKE} fill="none" />
      <path d={arcPath(VIGILANCE_ENTER, ALERTE_ENTER)} className="gauge-band gauge-band-vigilance" strokeWidth={STROKE} fill="none" />
      <path d={arcPath(ALERTE_ENTER, MAX_VALUE)} className="gauge-band gauge-band-alerte" strokeWidth={STROKE} fill="none" />
      <line x1={CENTER} y1={CENTER} x2={needleX} y2={needleY} className="gauge-needle" strokeWidth="3" strokeLinecap="round" />
      <circle cx={CENTER} cy={CENTER} r="5" className="gauge-hub" />
    </svg>
  )
}
