'use client'
import { useEffect, useRef, useState } from 'react'
import { useApp } from '@/lib/store'
import PixelArt from './PixelArt'
import { Bar } from './ui'
import { listStat, daysLeft, dueText } from '@/lib/calc'
import { label } from '@/lib/dates'

export const PRI = { 1: { n: 'P1', c: 'var(--p1)' }, 2: { n: 'P2', c: 'var(--p2)' }, 3: { n: 'P3', c: 'var(--p3)' } }
const MAX = 5

export default function ListCard({ list, idx = 0, compact }) {
  const { data, update, create, select } = useApp()
  const sec = data.sections.find((s) => s.id === list.section_id)
  const color = sec?.color || '#F0476E'
  const st = listStat(list, data.items)
  const [txt, setTxt] = useState('')
  const [burst, setBurst] = useState(false)
  const was = useRef(st.complete)
  useEffect(() => {
    if (st.complete && !was.current) { setBurst(true); const t = setTimeout(() => setBurst(false), 1100); was.current = true; return () => clearTimeout(t) }
    was.current = st.complete
  }, [st.complete])

  const dl = !st.complete ? daysLeft(list.due) : null
  const p = PRI[list.priority || 2]
  const shown = st.its.slice(0, MAX)
  const addItem = (e) => { e.preventDefault(); const t = txt.trim(); if (!t) return; create('items', { list_id: list.id, text: t }); setTxt('') }

  return (
    <article className={`card lcard ${st.complete ? 'is-complete' : ''} ${list.frog && !st.complete ? 'is-frog' : ''} ${burst ? 'burst' : ''}`} style={{ '--c': color, '--i': idx }}>
      <div className="cover"><PixelArt seed={list.id} color={color} /></div>
      <div className="cbody">
        <div className="ctop">
          <h3>{list.frog && !st.complete && <span title="Frog">🐸 </span>}{list.title}</h3>
          <button className="icon-btn sm" onClick={() => select('list', list.id)} aria-label="Ubah to-do list">✎</button>
        </div>
        <p className="chip-line">
          {sec ? <span>{sec.icon} {sec.name}</span> : <span>Tanpa section</span>}
          <span className="dotsep" style={{ color: p.c }}>● {p.n}</span>
          {list.due && <span className={dl != null && dl < 0 ? 'late' : ''}>{dl != null ? dueText(dl) : label(list.due)}</span>}
        </p>
        <div className="prog">
          <Bar v={st.pct} color={color} />
          <span className="prog-n"><b>{st.pct}%</b>{st.total ? ` · ${st.done}/${st.total}` : ''}</span>
        </div>
        {!!st.total && (
          <ul className="mini">
            {shown.map((it) => (
              <li key={it.id} className={it.done ? 'is-done' : ''}>
                <button className="ichk" onClick={() => update('items', it.id, { done: !it.done })} aria-label={it.done ? 'Batalkan' : 'Selesai'} style={{ '--c': color }}><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg></button>
                <span>{it.text}</span>
              </li>
            ))}
            {st.total > MAX && <li className="more-i"><button onClick={() => select('list', list.id)}>+{st.total - MAX} item lagi</button></li>}
          </ul>
        )}
        {!compact && (
          <form className="qadd" onSubmit={addItem}>
            <input placeholder="+ item baru, Enter" value={txt} onChange={(e) => setTxt(e.target.value)} aria-label="Tambah item" />
          </form>
        )}
        {!st.total && (
          <div className="crow"><button className="btn ghost xs" onClick={() => update('lists', list.id, { done: !list.done })}>{list.done ? 'Buka lagi' : '✓ Tandai selesai'}</button></div>
        )}
        {st.complete && <p className="done-badge">✓ Selesai</p>}
      </div>
    </article>
  )
}
