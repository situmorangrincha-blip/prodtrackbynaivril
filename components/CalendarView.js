'use client'
import { useMemo, useState } from 'react'
import { useApp } from '@/lib/store'
import { Bar, Tabs } from './ui'
import { dayStat, listStat } from '@/lib/calc'
import { HARI, BLN, BLN_FULL, ymd, addDays, weekStart, today, label } from '@/lib/dates'

export default function CalendarView({ compact }) {
  const { data, select, update } = useApp()
  const [mode, setMode] = useState(compact ? 'week' : 'month')
  const [off, setOff] = useState(0)
  const [pick, setPick] = useState(today())
  const t0 = today()
  const now = new Date()
  const base = mode === 'week' ? addDays(weekStart(now), off * 7) : new Date(now.getFullYear(), now.getMonth() + off, 1)
  const days = useMemo(() => {
    if (mode === 'week') return Array.from({ length: 7 }, (_, i) => addDays(base, i))
    const first = weekStart(base), end = new Date(base.getFullYear(), base.getMonth() + 1, 0)
    const n = Math.ceil(((end - first) / 864e5 + 1) / 7) * 7
    return Array.from({ length: n }, (_, i) => addDays(first, i))
  }, [mode, off]) // eslint-disable-line
  const inRange = (d) => mode === 'week' || d.getMonth() === base.getMonth()
  const stats = useMemo(() => Object.fromEntries(days.map((d) => [ymd(d), dayStat(ymd(d), data.lists, data.items)])), [days, data])

  const sum = days.filter(inRange).reduce((a, d) => { const s = stats[ymd(d)]; return { t: a.t + s.total, d: a.d + s.done, a: a.a + s.acts, active: a.active + (s.acts || s.total ? 1 : 0) } }, { t: 0, d: 0, a: 0, active: 0 })
  const pctAll = sum.t ? Math.round((sum.d / sum.t) * 100) : 0
  const title = mode === 'week' ? `${days[0].getDate()} ${BLN[days[0].getMonth()]} – ${days[6].getDate()} ${BLN[days[6].getMonth()]} ${days[6].getFullYear()}` : `${BLN_FULL[base.getMonth()]} ${base.getFullYear()}`
  const ps = stats[pick] || dayStat(pick, data.lists, data.items)
  const doneThatDay = data.items.filter((i) => i.done && i.done_at && ymd(new Date(i.done_at)) === pick)

  return (
    <div className="calv">
      <div className="wk-head">
        <Tabs tabs={[['week', 'Minggu'], ['month', 'Bulan']]} value={mode} onChange={(m) => { setMode(m); setOff(0) }} />
        <div className="wk-nav">
          <b>{title}</b>
          <button className="icon-btn sm" onClick={() => setOff(off - 1)} aria-label="Sebelumnya">‹</button>
          <button className="btn ghost xs" onClick={() => { setOff(0); setPick(t0) }}>Hari ini</button>
          <button className="icon-btn sm" onClick={() => setOff(off + 1)} aria-label="Berikutnya">›</button>
        </div>
      </div>

      <div className="recap">
        <div className="recap-bar"><span>Rekap {mode === 'week' ? 'minggu' : 'bulan'} ini</span><Bar v={pctAll} tall label={`${pctAll}%`} /></div>
        <p className="recap-n"><b>{sum.d}/{sum.t}</b> item terjadwal selesai · <b>{sum.a}</b> dicentang · <b>{sum.active}</b> hari aktif</p>
      </div>

      <div key={mode + off} className={`cal ${mode} anim`}>
        {days.slice(0, 7).map((d) => <div key={d.getDay()} className="dow">{HARI[d.getDay()]}</div>)}
        {days.map((d, i) => {
          const k = ymd(d), s = stats[k], dim = !inRange(d)
          return (
            <button key={k} className={`day ${k === t0 ? 'now' : ''} ${k === pick ? 'pick' : ''} ${dim ? 'dim' : ''} ${s.total && s.pct === 100 ? 'ok' : ''}`} style={{ '--i': i, '--h': s.total ? s.pct : 0 }} onClick={() => setPick(k)}>
              <span className="dn">{d.getDate()}</span>
              {s.total > 0 && <><Bar v={s.pct} /><small className="dpct">{s.done}/{s.total}</small></>}
              {s.acts > 0 && <small className="dacts">✓{s.acts}</small>}
              {mode === 'week' && s.due.map((l) => <span key={l.id} className="dchip" style={{ '--c': data.sections.find((x) => x.id === l.section_id)?.color || 'var(--accent)' }}>{l.title}</span>)}
            </button>
          )
        })}
      </div>

      <div className="dayd">
        <h4>{label(pick)}{pick === t0 ? ' · hari ini' : ''}</h4>
        {ps.due.length === 0 && doneThatDay.length === 0 && <p className="muted sm">Tidak ada to-do list jatuh tempo atau item yang dicentang.</p>}
        {ps.due.map((l) => { const s = listStat(l, data.items); return (
          <button key={l.id} className="drow" onClick={() => select('list', l.id)}>
            <span>{l.title}</span><Bar v={s.pct} /><b>{s.pct}%</b>
          </button>
        ) })}
        {doneThatDay.length > 0 && <p className="k">Dicentang hari itu</p>}
        {doneThatDay.slice(0, 8).map((i) => <p key={i.id} className="dline">✓ {i.text} <small className="muted">· {data.lists.find((l) => l.id === i.list_id)?.title}</small></p>)}
      </div>
    </div>
  )
}
