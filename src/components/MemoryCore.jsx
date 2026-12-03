import { useEffect, useRef } from 'react'

const STAR_COUNT = 60

// Purely decorative "holographic artifact from 2046": a correctly-built
// CSS 3D cube (each face sized/placed with the standard cube recipe and
// backface-visibility: hidden, so it reads as a clean solid instead of a
// translucent overlapping mess), two tilted orbit rings carrying a
// glowing satellite dot, a pulsing bloom halo, a canvas nebula behind it
// (native Canvas 2D — no new dependency), and a light mouse-parallax
// tilt. aria-hidden because it carries no information a screen reader
// needs; the hero text next to it already says everything.
export default function MemoryCore() {
  const canvasRef = useRef(null)
  const stageRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const size = 420
    canvas.width = size * dpr
    canvas.height = size * dpr
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`
    ctx.scale(dpr, dpr)

    // Golden-angle spiral placement: even coverage without Math.random().
    const stars = Array.from({ length: STAR_COUNT }, (_, i) => ({
      angle: (i * 137.508 * Math.PI) / 180,
      radius: 30 + ((i * 29) % 190),
      speed: 0.12 + (i % 5) * 0.04,
      size: 1 + (i % 3),
      warm: i % 3 === 0,
    }))

    const cx = size / 2
    const cy = size / 2
    let frame = reduceMotion ? 600 : 0
    let raf = null

    function draw() {
      ctx.clearRect(0, 0, size, size)
      ctx.globalCompositeOperation = 'lighter'
      for (const s of stars) {
        const a = s.angle + frame * s.speed * 0.01
        const x = cx + Math.cos(a) * s.radius
        const y = cy + Math.sin(a) * s.radius * 0.5
        const glow = s.size * 5
        const grd = ctx.createRadialGradient(x, y, 0, x, y, glow)
        const rgb = s.warm ? '255,210,63' : '127,216,255'
        grd.addColorStop(0, `rgba(${rgb},.85)`)
        grd.addColorStop(1, `rgba(${rgb},0)`)
        ctx.fillStyle = grd
        ctx.beginPath()
        ctx.arc(x, y, glow, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    if (reduceMotion) {
      draw()
      return undefined
    }

    function loop() {
      frame += 1
      draw()
      raf = requestAnimationFrame(loop)
    }
    function onVisibility() {
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf)
        raf = null
      } else if (!raf) {
        loop()
      }
    }
    loop()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    if (reduceMotion || coarsePointer) return undefined

    function onMove(e) {
      const rect = stage.getBoundingClientRect()
      const px = (e.clientX - rect.left) / rect.width - 0.5
      const py = (e.clientY - rect.top) / rect.height - 0.5
      stage.style.setProperty('--tilt-x', `${(-py * 16).toFixed(2)}deg`)
      stage.style.setProperty('--tilt-y', `${(px * 16).toFixed(2)}deg`)
    }
    function onLeave() {
      stage.style.setProperty('--tilt-x', '0deg')
      stage.style.setProperty('--tilt-y', '0deg')
    }
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', onLeave)
    return () => {
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div className="memory-core" aria-hidden="true">
      <canvas ref={canvasRef} className="core-nebula" />
      <span className="core-glow" />
      <div className="core-stage" ref={stageRef}>
        <div className="core-tilt">
          <div className="core-shape">
            <span className="core-face face-front" />
            <span className="core-face face-back" />
            <span className="core-face face-right" />
            <span className="core-face face-left" />
            <span className="core-face face-top" />
            <span className="core-face face-bottom" />
          </div>
          <span className="core-ring ring-a"><span className="ring-dot" /></span>
          <span className="core-ring ring-b"><span className="ring-dot" /></span>
        </div>
      </div>
    </div>
  )
}
