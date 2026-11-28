import { hexRgb } from './theme'

export function rng(seed) {
  let a = seed >>> 0
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 }
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`

export function palette(hex) {
  const acc = hexRgb(hex), dark = [6, 5, 16], pink = [255, 110, 160], cyan = [53, 214, 245], gold = [255, 200, 90]
  return {
    top: mix(acc, dark, 0.9), mid: mix(acc, [60, 20, 90], 0.55), hor: mix(acc, pink, 0.45),
    far: mix(acc, dark, 0.78), near: mix(acc, dark, 0.93), edge: acc, neon: [acc, cyan, gold, pink], road: [10, 8, 20], dark,
  }
}

export function buildCity(W, H, seed) {
  const r = rng(seed)
  const layer = (hMin, hMax, wMin, wMax) => {
    const out = []; let x = -2
    while (x < W) {
      const w = Math.round(wMin + r() * (wMax - wMin)), h = Math.round(H * (hMin + r() * (hMax - hMin)))
      const wins = []
      for (let wx = 1; wx < w - 1; wx += 2) for (let wy = 3; wy < h - 2; wy += 3) if (r() < 0.42) wins.push([wx, wy, Math.floor(r() * 4), r()])
      out.push({ x, w, h, wins, sign: r() < 0.14 ? Math.floor(r() * 4) : -1 })
      x += w + (r() < 0.3 ? 1 : 0)
    }
    return out
  }
  return {
    far: layer(0.25, 0.55, 4, 8), near: layer(0.32, 0.78, 6, 12),
    stars: Array.from({ length: Math.max(8, W >> 3) }, () => [r() * W, r() * H * 0.4, r()]),
    cars: Array.from({ length: 5 }, () => ({ x: r() * W, lane: r() < 0.5 ? 0 : 1, sp: 5 + r() * 9, c: Math.floor(r() * 4) })),
    moon: [Math.round(W * (0.1 + r() * 0.8)), Math.round(H * (0.12 + r() * 0.15)), Math.max(3, Math.round(H * 0.1))],
    rain: Array.from({ length: Math.max(16, W >> 2) }, () => [r(), r(), 0.6 + r() * 0.8]),
  }
}

export function drawCity(ctx, W, H, city, pal, t = 0, animated = false) {
  const px = (x, y, w, h, c, a = 1) => { ctx.fillStyle = css(c, a); ctx.fillRect(Math.round(x), Math.round(y), w, h) }
  ctx.clearRect(0, 0, W, H)
  const horizon = Math.round(H * 0.82)
  for (let y = 0; y < horizon; y++) {
    const k = Math.round(Math.pow(y / horizon, 1.6) * 9) / 9
    px(0, y, W, 1, k < 0.5 ? mix(pal.top, pal.mid, k * 2) : mix(pal.mid, pal.hor, (k - 0.5) * 2))
  }
  for (const [x, y, p] of city.stars) if (animated ? Math.sin(t * 1.5 + p * 40) > -0.2 : p > 0.3) px(x, y, 1, 1, [255, 255, 255], 0.5)
  const [mx, my, mr] = city.moon
  for (let dy = -mr; dy <= mr; dy++) for (let dx = -mr; dx <= mr; dx++) if (dx * dx + dy * dy <= mr * mr) px(mx + dx, my + dy, 1, 1, mix(pal.hor, [255, 240, 230], 0.6), 0.9)
  const drawLayer = (arr, col, lit) => {
    for (const b of arr) {
      const top = horizon - b.h
      px(b.x, top, b.w, b.h, col)
      if (lit) { px(b.x + b.w - 1, top, 1, b.h, pal.edge, 0.35); px(b.x, top, b.w, 1, pal.edge, 0.22) }
      for (const [wx, wy, ci, ph] of b.wins) {
        const on = animated ? Math.sin(t * 0.5 + ph * 30) > -0.55 : true
        if (on) px(b.x + wx, top + wy, 1, 1, pal.neon[ci], lit ? 0.9 : 0.35)
      }
      if (lit && b.sign >= 0) {
        const f = animated ? (Math.sin(t * 2.2 + b.x) > -0.3 ? 1 : 0.25) : 1
        px(b.x + 1, top - 2, Math.max(2, b.w - 2), 1, pal.neon[b.sign], f)
      }
    }
  }
  drawLayer(city.far, pal.far, false)
  drawLayer(city.near, pal.near, true)
  px(0, horizon, W, H - horizon, pal.road)
  px(0, horizon, W, 1, pal.edge, 0.5)
  for (let x = 0; x < W; x += 6) px(x, horizon + Math.max(2, Math.floor((H - horizon) / 2)), 3, 1, [255, 255, 255], 0.14)
  for (const c of city.cars) {
    const x = animated ? (c.lane ? W - ((c.x + t * c.sp) % (W + 8)) : (c.x + t * c.sp) % (W + 8)) - 4 : c.x
    const y = horizon + 1 + c.lane * Math.max(2, Math.floor((H - horizon) / 2))
    px(x, y, 3, 1, pal.neon[c.c]); px(c.lane ? x - 1 : x + 3, y, 1, 1, [255, 250, 210])
  }
  if (animated) {
    for (const [a, b, s] of city.rain) {
      const x = (a * W + t * 4 * s) % W, y = (b * H + t * 26 * s) % H
      px(x, y, 1, 2, [190, 200, 255], 0.22)
    }
  }
}
