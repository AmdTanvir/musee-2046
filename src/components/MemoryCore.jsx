// A purely decorative "holographic artifact from 2046": a rotating
// low-poly gem rendered with CSS 3D transforms (no canvas, no WebGL,
// no new dependency — stays inside the project's eco-design budget)
// plus a handful of ambient glowing motes. aria-hidden because it
// carries no information a screen reader needs; the hero text next
// to it already says everything.
const SIDE_ANGLES = [0, 60, 120, 180, 240, 300]

// Fixed, hand-placed positions/timings rather than Math.random() —
// deterministic markup, no client-side computation needed.
const PARTICLES = [
  { x: '8%', y: '20%', dur: '6.5s', delay: '0s' },
  { x: '85%', y: '12%', dur: '7.2s', delay: '.4s' },
  { x: '92%', y: '55%', dur: '5.8s', delay: '1.1s' },
  { x: '78%', y: '85%', dur: '6.9s', delay: '.2s' },
  { x: '18%', y: '88%', dur: '7.6s', delay: '1.6s' },
  { x: '4%', y: '58%', dur: '6.1s', delay: '.9s' },
  { x: '50%', y: '4%', dur: '7.9s', delay: '1.3s' },
  { x: '55%', y: '95%', dur: '6.3s', delay: '.6s' },
  { x: '30%', y: '10%', dur: '7.1s', delay: '1.8s' },
  { x: '70%', y: '30%', dur: '5.6s', delay: '.1s' },
]

export default function MemoryCore() {
  return (
    <div className="memory-core" aria-hidden="true">
      <div className="core-stage">
        <div className="core-shape">
          {SIDE_ANGLES.map((deg) => (
            <span key={deg} className="core-face" style={{ '--face-rot': `${deg}deg` }} />
          ))}
          <span className="core-face core-face-top" />
          <span className="core-face core-face-bottom" />
        </div>
        <span className="core-ring core-ring-a" />
        <span className="core-ring core-ring-b" />
      </div>
      <div className="core-particles">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            style={{ left: p.x, top: p.y, '--dur': p.dur, '--delay': p.delay }}
          />
        ))}
      </div>
    </div>
  )
}
