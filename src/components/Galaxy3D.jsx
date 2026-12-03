import { useEffect, useRef } from 'react'

/**
 * A rotating 3D spiral galaxy drawn on a plain 2D canvas — no WebGL
 * library. Each star has (x, y, z) coordinates; every frame we rotate
 * them around the vertical axis and project them with a simple
 * perspective divide (scale = focal / (focal + z)).
 *
 * Why not three.js: it would add ~150 KB to the bundle, and our EROOM
 * eco-design commitment keeps all code in the first page's single bundle.
 * This file is ~3 KB and does the same visual job for a hero background.
 *
 * Sober by design: fewer stars on small screens, device-pixel-ratio
 * capped at 2, animation paused when the hero is off-screen or the tab
 * is hidden, and a single still frame under prefers-reduced-motion.
 */

const ARMS = 3
const TILT = 1.05 // radians: how much the galaxy disc leans towards us
const CORE = [255, 210, 63] // gold, matches --accent
const EDGE = [127, 216, 255] // blue, matches --future

function gaussian(rng = Math.random) {
  // Box-Muller, good enough for scattering stars.
  return Math.sqrt(-2 * Math.log(rng() || 1e-9)) * Math.cos(2 * Math.PI * rng())
}

export function createStars(count, radius) {
  const stars = []
  for (let i = 0; i < count; i++) {
    const r = Math.pow(Math.random(), 0.7) * radius // denser towards the core
    const t = r / radius // 0 at the core, 1 at the edge
    const armAngle = ((i % ARMS) / ARMS) * Math.PI * 2
    const swirl = t * 4.2 // the further out, the more the arm has wound
    const angle = armAngle + swirl + gaussian() * 0.28 * (1 - t * 0.5)
    stars.push({
      x: Math.cos(angle) * r + gaussian() * radius * 0.03,
      z: Math.sin(angle) * r + gaussian() * radius * 0.03,
      y: gaussian() * radius * 0.05 * (1 - t), // thick bulge, thin disc
      size: 1 + Math.random() * 1.8,
      color: CORE.map((c, k) => Math.round(c + (EDGE[k] - c) * Math.min(1, t * 1.3))),
    })
  }
  return stars
}

export default function Galaxy3D() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let stars = []
    let width = 0
    let height = 0
    let angle = 0
    let frame = 0
    let visible = true
    // Mouse parallax: the galaxy leans slightly towards the pointer.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const radius = Math.min(width, height * 1.6) * 0.48
      stars = createStars(width < 600 ? 900 : 2200, radius)
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      const cx = width / 2
      const cy = height / 2
      // Soft glowing core, so the galaxy reads as one object.
      const coreR = Math.min(width, height) * 0.35
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR)
      glow.addColorStop(0, 'rgba(255, 220, 120, .35)')
      glow.addColorStop(0.35, 'rgba(255, 180, 80, .12)')
      glow.addColorStop(1, 'rgba(127, 216, 255, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(cx - coreR, cy - coreR, coreR * 2, coreR * 2)
      ctx.globalCompositeOperation = 'lighter' // overlapping stars glow
      const focal = Math.max(width, height)
      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05
      const cosA = Math.cos(angle)
      const sinA = Math.sin(angle)
      const tilt = TILT + pointer.y * 0.25
      const cosT = Math.cos(tilt)
      const sinT = Math.sin(tilt)
      const yaw = pointer.x * 0.25

      for (const s of stars) {
        // 1. spin around the galaxy's own axis
        const x1 = s.x * cosA - s.z * sinA
        const z1 = s.x * sinA + s.z * cosA
        // 2. tilt the disc towards the viewer
        const y2 = s.y * cosT - z1 * sinT
        const z2 = s.y * sinT + z1 * cosT
        // 3. small sideways lean from the mouse
        const x3 = x1 + z2 * yaw
        // 4. perspective projection
        const scale = focal / (focal + z2)
        const px = cx + x3 * scale
        const py = cy + y2 * scale
        const depthAlpha = Math.max(0.3, Math.min(1, scale))
        const [r, g, b] = s.color
        ctx.fillStyle = `rgba(${r},${g},${b},${depthAlpha})`
        const size = s.size * scale
        ctx.fillRect(px, py, size, size)
      }
      ctx.globalCompositeOperation = 'source-over'
    }

    const loop = () => {
      angle += 0.0018
      draw()
      frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0
    }
    const start = () => {
      if (!reduced && !frame && visible && !document.hidden) frame = requestAnimationFrame(loop)
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      pointer.tx = (e.clientX - rect.left) / rect.width - 0.5
      pointer.ty = (e.clientY - rect.top) / rect.height - 0.5
    }

    resize()
    draw() // first frame immediately (and the only one under reduced motion)
    start()

    const ro = new ResizeObserver(() => { resize(); draw() })
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    io.observe(canvas)
    document.addEventListener('visibilitychange', start)
    window.addEventListener('pointermove', onMove)

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', start)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={canvasRef} className="galaxy" aria-hidden="true" />
}
