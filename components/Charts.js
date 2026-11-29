'use client'
import { label } from '@/lib/dates'

// Batang + angka di atas tiap batang
export function BarChart({ days, max, unit = 'item selesai' }) {
  const W = 300, H = 140, base = 112, top = 18, bw = 14, step = (W - 6) / days.length
  const ticks = [0.5, 1]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={`Grafik ${unit} per hari`}>
      {ticks.map((g) => <g key={g}><line x1="0" x2={W} y1={base - g * (base - top)} y2={base - g * (base - top)} className="grid" /><text x="0" y={base - g * (base - top) - 2} className="tick">{Math.round(max * g)}</text></g>)}
      {days.map((d, i) => {
        const h = (d.n / max) * (base - top), x = i * step + (step - bw) / 2 + 3, last = i === days.length - 1
        return (
          <g key={d.k} className="bar" style={{ '--i': i }}>
            <rect x={x} y={base - Math.max(h, 2)} width={bw} height={Math.max(h, 2)} rx="3" fill={last ? 'var(--accent)' : 'rgba(var(--accent-rgb),.42)'} />
            <text x={x + bw / 2} y={base - Math.max(h, 2) - 4} textAnchor="middle" className={`val ${d.n ? '' : 'zero'}`}>{d.n}</text>
            <text x={x + bw / 2} y={base + 14} textAnchor="middle">{d.d.getDate()}</text>
            <title>{label(d.k)}: {d.n} {unit}</title>
          </g>
        )
      })}
    </svg>
  )
}

// Baris progress berlabel (nama, bar, persen, keterangan)
export function HBars({ rows }) {
  return (
    <ul className="hbars">
      {rows.map((r, i) => (
        <li key={r.key} style={{ '--i': i }}>
          <span className="hl-name" title={r.name}>{r.name}</span>
          <span className="hl-bar"><i style={{ width: `${r.pct}%`, background: r.color || 'var(--accent)' }} /></span>
          <b className="hl-pct">{r.pct}%</b>
          <small className="hl-sub">{r.sub}</small>
        </li>
      ))}
    </ul>
  )
}
