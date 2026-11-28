'use client'
import { useEffect, useRef } from 'react'
import { buildCity, drawCity, palette, hash } from '@/lib/pixel'

// Sampul pixel-art statis untuk kartu; seed dari id, warna dari kolom color
export default function PixelArt({ seed = 'x', color = '#F0476E', w = 72, h = 28 }) {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    drawCity(ctx, w, h, buildCity(w, h, hash(seed)), palette(color), 0, false)
  }, [seed, color, w, h])
  return <canvas ref={ref} width={w} height={h} className="pix" aria-hidden="true" />
}
