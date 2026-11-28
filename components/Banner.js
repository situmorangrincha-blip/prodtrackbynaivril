'use client'
import { useEffect, useRef } from 'react'
import { buildCity, drawCity, palette } from '@/lib/pixel'

// Banner kota pixel-art beranimasi (hujan, mobil, jendela berkedip). Warna ikut aksen tema.
export default function Banner() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let W, H, city, raf, last = 0, pal
    const getPal = () => palette(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#F0476E')
    const size = () => {
      const b = c.getBoundingClientRect()
      W = Math.max(60, Math.ceil(b.width / 3)); H = Math.max(24, Math.ceil(b.height / 3))
      c.width = W; c.height = H; city = buildCity(W, H, 20261128); pal = getPal()
      if (reduce) drawCity(ctx, W, H, city, pal, 0, false)
    }
    const loop = (ts) => {
      if (ts - last > 80) { last = ts; drawCity(ctx, W, H, city, pal, ts / 1000, true) }
      raf = requestAnimationFrame(loop)
    }
    size()
    if (!reduce) raf = requestAnimationFrame(loop)
    const ro = new ResizeObserver(size); ro.observe(c)
    const mo = new MutationObserver(() => { pal = getPal(); if (reduce) drawCity(ctx, W, H, city, pal, 0, false) })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
    return () => { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect() }
  }, [])
  return <canvas ref={ref} className="banner" aria-hidden="true" />
}
