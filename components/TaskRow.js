'use client'
import { useApp } from '@/lib/store'
import { today } from '@/lib/dates'

export const PRI = { 1: { n: 'P1', c: 'var(--p1)' }, 2: { n: 'P2', c: 'var(--p2)' }, 3: { n: 'P3', c: 'var(--p3)' } }

export default function TaskRow({ t }) {
  const { update, remove, openForm } = useApp()
  const p = PRI[t.priority || 2] || PRI[2]
  return (
    <li className={`task ${t.done ? 'is-done' : ''}`} style={{ '--p': p.c }}>
      <button className="chk" onClick={() => update('tasks', t.id, { done: !t.done })} aria-label={t.done ? 'Batalkan selesai' : 'Selesai'}><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg></button>
      <span className="t-title">{t.title}</span>
      <span className="t-meta">
        {t.frog && <em className="frog-tag">frog</em>}
        <i className="pdot" title={p.n} />
        {t.due && t.due < today() && !t.done && <b className="late">telat</b>}
      </span>
      {!t.done && (
        <span className="t-act">
          <button onClick={() => update('tasks', t.id, { frog: !t.frog })} title="Jadikan frog" className={t.frog ? 'on' : ''}>🐸</button>
          <button onClick={() => openForm('task', t)} title="Ubah">✎</button>
          <button onClick={() => remove('tasks', t.id)} title="Hapus">×</button>
        </span>
      )}
    </li>
  )
}
