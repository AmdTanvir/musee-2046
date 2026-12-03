import { useEffect, useRef } from 'react'

const STAR_COUNT = 70
const NEBULA_COUNT = 3
const SHOOTING_STAR_PERIOD = 260 // frames between shooting stars

// A site-wide "deep space" backdrop: a canvas pinned behind every page
// (z-index: -1, see .starfield-canvas), drawing glowing drifting stars,
// a couple of slow nebula blobs, and the occasional shooting star.
// Native Canvas 2D — no new dependency, no WebGL. First version of this
// used flat 1px dots and was effectively invisible against the existing
// background art once actually screenshotted — this one uses the same
// glow-dot technique as the Home hero's Memory Core (proven visible),
// pushed up in size/brightness so it reads clearly without ever
// threatening text legibility. Skipped entirely in high-contrast mode
// (that mode's whole point is to remove decoration), and reduced to a
// single still frame under prefers-reduced-motion.
export default function Starfield({ active = true }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    let width = window.innerWidth
    let height = window.innerHeight

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    // Golden-angle placement: even spread across the viewport, no
    // Math.random() needed for a pleasant, non-clumped field.
    const stars = Array.from({ length: STAR_COUNT }, (_, i) => ({
      xr: (i * 137.508) % 100 / 100,
      yr: (i * 91.7) % 100 / 100,
      size: 1.4 + (i % 4) * 0.7,
      speed: 0.015 + (i % 5) * 0.01,
      drift: (i % 2 === 0 ? 1 : -1) * (0.1 + (i % 3) * 0.06),
      warm: i % 5 === 0,
    }))
    const nebulae = Array.from({ length: NEBULA_COUNT }, (_, i) => ({
      xr: 0.15 + i * 0.35,
      yr: 0.2 + (i % 2) * 0.5,
      r: 260 + i * 70,
      speed: 0.004 + i * 0.001,
      warm: i === 1,
    }))

    let frame = reduceMotion ? 4000 : 0
    let raf = null

    function drawStar(x, y, size, rgb, alpha) {
      const glow = size * 4.5
      const grd = ctx.createRadialGradient(x, y, 0, x, y, glow)
      grd.addColorStop(0, `rgba(${rgb},${alpha})`)
      grd.addColorStop(0.4, `rgba(${rgb},${(alpha * 0.35).toFixed(2)})`)
      grd.addColorStop(1, `rgba(${rgb},0)`)
      ctx.fillStyle = grd
      ctx.beginPath()
      ctx.arc(x, y, glow, 0, Math.PI * 2)
      ctx.fill()
    }

    function shootingStarAt(cycleFrame) {
      const life = 70
      if (cycleFrame >= life) return
      // One of 3 fixed, pleasant trajectories, chosen by which period we're in.
      const lane = Math.floor(frame / SHOOTING_STAR_PERIOD) % 3
      const starts = [
        { x: width * 0.08, y: height * 0.12, dx: 1, dy: 0.45 },
        { x: width * 0.92, y: height * 0.1, dx: -1, dy: 0.5 },
        { x: width * 0.15, y: height * 0.85, dx: 0.9, dy: -0.4 },
      ]
      const s = starts[lane]
      const t = cycleFrame / life
      const travel = t * Math.max(width, height) * 0.55
      const x = s.x + s.dx * travel
      const y = s.y + s.dy * travel
      const tailLen = 90 * Math.sin(Math.min(1, t * 3) * Math.PI / 2)
      const tx = x - s.dx * tailLen
      const ty = y - s.dy * tailLen
      const fade = Math.sin(t * Math.PI) // in, peak, out
      const grd = ctx.createLinearGradient(tx, ty, x, y)
      grd.addColorStop(0, 'rgba(242,244,255,0)')
      grd.addColorStop(1, `rgba(242,244,255,${(0.85 * fade).toFixed(2)})`)
      ctx.strokeStyle = grd
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(tx, ty)
      ctx.lineTo(x, y)
      ctx.stroke()
      drawStar(x, y, 1.6, '242,244,255', 0.8 * fade)
    }

    function draw() {
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (const n of nebulae) {
        const x = n.xr * width + Math.sin(frame * n.speed) * 40
        const y = n.yr * height + Math.cos(frame * n.speed * 0.8) * 30
        const grd = ctx.createRadialGradient(x, y, 0, x, y, n.r)
        const rgb = n.warm ? '255,210,63' : '127,216,255'
        grd.addColorStop(0, `rgba(${rgb},.07)`)
        grd.addColorStop(1, `rgba(${rgb},0)`)
        ctx.fillStyle = grd
        ctx.fillRect(x - n.r, y - n.r, n.r * 2, n.r * 2)
      }

      for (const s of stars) {
        const x = (s.xr * width + frame * s.drift) % (width + 40) - 20
        const y = (s.yr * height + frame * s.speed * 6) % (height + 40) - 20
        const twinkle = 0.5 + 0.4 * Math.sin(frame * 0.035 + s.xr * 50)
        const rgb = s.warm ? '255,210,63' : '127,216,255'
        drawStar(x, y, s.size, rgb, Math.max(0.15, twinkle).toFixed(2))
      }

      const cyclePos = frame % SHOOTING_STAR_PERIOD
      shootingStarAt(cyclePos)
    }

    if (reduceMotion) {
      draw()
      const onResize = () => { resize(); draw() }
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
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
    function onResize() { resize() }

    loop()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', onResize)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [active])

  if (!active) return null
  return <canvas ref={canvasRef} className="starfield-canvas" aria-hidden="true" />
}
