'use client'
import { useEffect, useState } from 'react'
import { useApp } from '@/lib/store'
import { Panel } from './ui'
import { Bar } from './ui'
import { pickFrog, dayStat, listStat } from '@/lib/calc'
import { today, ymd, addDays, HARI_FULL, BLN_FULL, weekNo } from '@/lib/dates'

export const MOODS = [['productive', '🟢', 'Produktif'], ['calm', '🔵', 'Tenang'], ['inspired', '🟣', 'Terinspirasi'], ['tired', '🟠', 'Lelah'], ['stressed', '🔴', 'Tertekan']]
const KEY = () => 'sb_daily_' + today()
const blank = { mood: '', top: [0, 1, 2].map(() => ({ t: '', done: false })) }

export default function DailyReport() {
  const { data, select } = useApp()
  const t = today(), now = new Date()
  const [d, setD] = useState(blank)
  useEffect(() => { try { setD({ ...blank, ...JSON.parse(localStorage.getItem(KEY()) || '{}') }) } catch {} }, [])
  const save = (n) => { setD(n); try { localStorage.setItem(KEY(), JSON.stringify(n)) } catch {} }

  const open = data.lists.filter((x) => !listStat(x, data.items).complete)
  const overdue = open.filter((x) => x.due && x.due < t)
  const lastWeek = open.filter((x) => x.due && x.due < t && x.due >= ymd(addDays(now, -7)))
  const monthEnd = ymd(new Date(now.getFullYear(), now.getMonth() + 1, 0))
  const upcoming = open.filter((x) => x.due && x.due >= t && x.due <= monthEnd)
  const frog = pickFrog(data.lists, data.items)
  const ds = dayStat(t, data.lists, data.items)
  const filled = d.top.filter((x) => x.t).length, doneN = d.top.filter((x) => x.done && x.t).length

  return (
    <Panel icon="☀️" title="Daily-Report" className="daily">
      <p className="date">{HARI_FULL[now.getDay()]}, {now.getDate()} {BLN_FULL[now.getMonth()]} {now.getFullYear()} <span>· Minggu {weekNo(now)}</span></p>
      <label className="moodrow">
        <span>Mood</span>
        <select className="field sm" value={d.mood} onChange={(e) => save({ ...d, mood: e.target.value })}>
          <option value="">Pilih mood</option>
          {MOODS.map(([k, e, n]) => <option key={k} value={k}>{e} {n}</option>)}
        </select>
      </label>
      {frog && (
        <div className="frogline">
          <span>🐸 Frog hari ini</span>
          <b>{frog.title}</b>
          <button className="btn solid xs" onClick={() => select('list', frog.id)}>Buka</button>
        </div>
      )}
      <p className="k">Progress hari ini</p>
      <Bar v={ds.pct} tall label={ds.total ? `${ds.done}/${ds.total}` : '–'} />
      <p className="remind">{ds.total ? `${ds.pct}% item jatuh tempo hari ini selesai · ✓${ds.acts} dicentang` : `Belum ada to-do list jatuh tempo hari ini · ✓${ds.acts} dicentang`}</p>
      <p className="k">Top 3 hari ini ({doneN}/{filled || 3})</p>
      <ul className="top3">
        {d.top.map((x, i) => (
          <li key={i} className={x.done ? 'is-done' : ''}>
            <input type="checkbox" checked={x.done} disabled={!x.t} onChange={(e) => save({ ...d, top: d.top.map((y, j) => (j === i ? { ...y, done: e.target.checked } : y)) })} aria-label={`Selesai ${i + 1}`} />
            <input className="t3" placeholder={`Prioritas ${i + 1}`} value={x.t} onChange={(e) => setD({ ...d, top: d.top.map((y, j) => (j === i ? { ...y, t: e.target.value } : y)) })} onBlur={() => save(d)} />
          </li>
        ))}
      </ul>
      <p className="k warn">Jatuh tempo & mendatang</p>
      <p className={`dueline ${overdue.length ? 'bad' : 'good'}`}>{overdue.length ? `Ada ${overdue.length} to-do list telat. Beresin dulu.` : 'Aman! Tidak ada yang telat.'}</p>
      <p className="k">Pengingat</p>
      <p className="remind">⚠️ {lastWeek.length} list telat minggu lalu</p>
      <p className="remind">🔔 {upcoming.length} list jatuh tempo bulan ini</p>
    </Panel>
  )
}
