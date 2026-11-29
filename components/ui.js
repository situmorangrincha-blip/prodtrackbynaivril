'use client'
import { useEffect, useRef, useState } from 'react'

export function Panel({ icon, title, actions, children, className = '', collapsible = true, flush }) {
  const [c, setC] = useState(false)
  return (
    <section className={`panel rise ${className}`}>
      <header className="ph">
        <span className="pi" aria-hidden="true">{icon}</span>
        <h2>{title}</h2>
        <span className="grow" />
        {actions}
        {collapsible && <button className={`pc ${c ? 'is-c' : ''}`} onClick={() => setC(!c)} aria-label={c ? 'Buka panel' : 'Tutup panel'} aria-expanded={!c}>«</button>}
      </header>
      {!c && <div className={flush ? 'pbody flush' : 'pbody'}>{children}</div>}
    </section>
  )
}
// progress bar: isi melebar dari 0 saat muncul / saat nilai berubah
export function Bar({ v, color, label, tall }) {
  const [w, setW] = useState(0)
  useEffect(() => { const t = setTimeout(() => setW(Math.max(0, Math.min(100, v))), 60); return () => clearTimeout(t) }, [v])
  return (
    <div className={`bar-t ${tall ? 'tall' : ''}`} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${w}%`, background: color || 'var(--accent)' }} className={v >= 100 ? 'full' : ''} />
      {label && <b className="bar-l">{label}</b>}
    </div>
  )
}
export function CountUp({ to = 0, suffix = '' }) {
  const [v, setV] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    const a = from.current, t0 = performance.now(), dur = 700
    let raf
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); setV(Math.round(a + (to - a) * e)); if (p < 1) raf = requestAnimationFrame(tick); else from.current = to }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{v}{suffix}</>
}
export const Tabs = ({ tabs, value, onChange, extra }) => (
  <div className="tabs" role="tablist">
    {tabs.map(([k, n]) => <button role="tab" aria-selected={value === k} key={k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>{n}</button>)}
    {extra}
  </div>
)
export const Empty = ({ children, action }) => <p className="empty">{children}{action}</p>
