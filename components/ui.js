'use client'
import { useState } from 'react'

export function Panel({ icon, title, actions, children, className = '', collapsible = true, flush }) {
  const [c, setC] = useState(false)
  return (
    <section className={`panel ${className}`}>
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
export const Tabs = ({ tabs, value, onChange, extra }) => (
  <div className="tabs" role="tablist">
    {tabs.map(([k, n]) => <button role="tab" aria-selected={value === k} key={k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>{n}</button>)}
    {extra}
  </div>
)
export const Empty = ({ children, action }) => <p className="empty">{children}{action}</p>
