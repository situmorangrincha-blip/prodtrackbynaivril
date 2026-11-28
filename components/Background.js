'use client'
import { useEffect, useRef } from 'react'

// Garis kontur halus yang mengalir + orb warna aksen; mengikuti tema dan bereaksi pelan ke kursor
export default function Background() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w, h, dpr, raf, t = 0
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    const N = 22
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight
      c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const move = (e) => { m.tx = e.clientX / w; m.ty = e.clientY / h }
    const draw = () => {
      t += 0.01
      m.x += (m.tx - m.x) * 0.04; m.y += (m.ty - m.y) * 0.04
      const cs = getComputedStyle(document.documentElement)
      const acc = cs.getPropertyValue('--accent-rgb').trim() || '240,71,110'
      const dark = document.documentElement.dataset.theme !== 'light'
      const line = dark ? '150,160,255' : '22,22,29'
      ctx.clearRect(0, 0, w, h)
      const orbs = [[acc, 0.12, 0.2, 0.4, 0], ['60,200,255', 0.07, 0.9, 0.3, 2], ['150,100,255', 0.08, 0.5, 1, 4]]
      for (const [col, a, ox, oy, p] of orbs) {
        const x = (ox + Math.sin(t * 0.6 + p) * 0.06 + (m.x - 0.5) * 0.04) * w, y = (oy + Math.cos(t * 0.5 + p) * 0.06) * h, r = 0.4 * Math.max(w, h)
        const g = ctx.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, `rgba(${col},${dark ? a : a * 0.7})`); g.addColorStop(1, `rgba(${col},0)`)
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
      }
      const my = m.y * h
      for (let i = 0; i < N; i++) {
        const y0 = h * (0.04 + 0.94 * (i / (N - 1)))
        ctx.beginPath()
        for (let x = 0; x <= w + 18; x += 18) {
          const bump = Math.exp(-Math.pow((y0 - my) / (h * 0.18), 2)) * Math.sin(x * 0.006 - t * 1.4 + i) * 12 * (0.4 + m.x)
          const y = y0 + Math.sin(x * 0.0035 + t * 0.7 + i * 0.32) * 20 + Math.sin(x * 0.0105 - t * 0.5 + i * 0.2) * 7 + bump
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        const hot = i % 8 === 3
        ctx.strokeStyle = hot ? `rgba(${acc},0.22)` : `rgba(${line},${dark ? 0.045 : 0.05})`
        ctx.lineWidth = 1; ctx.stroke()
      }
      if (!reduce) raf = requestAnimationFrame(draw)
    }
    resize(); draw()
    addEventListener('resize', resize); addEventListener('pointermove', move)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move) }
  }, [])
  return <canvas ref={ref} className="bg" aria-hidden="true" />
}
