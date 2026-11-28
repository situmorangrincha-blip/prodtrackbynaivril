'use client'
import { useMemo, useState } from 'react'
import { useApp } from '@/lib/store'
import { Tabs, Empty } from '@/components/ui'
import TaskRow, { PRI } from '@/components/TaskRow'
import { today, ymd, addDays, label } from '@/lib/dates'

function Body() {
  const { data, create, update, openForm } = useApp()
  const [form, setForm] = useState({ title: '', priority: 2, due: '', frog: false })
  const [filter, setFilter] = useState('all')
  const [showDone, setShowDone] = useState(false)
  const t0 = today(), tomorrow = ymd(addDays(new Date(), 1))
  const open = data.tasks.filter((t) => !t.done), done = data.tasks.filter((t) => t.done)

  const frog = useMemo(() => {
    const manual = open.find((t) => t.frog)
    if (manual) return { t: manual, manual: true }
    const s = [...open].sort((a, b) => a.priority - b.priority || (a.due || '9').localeCompare(b.due || '9'))[0]
    return s ? { t: s, manual: false } : null
  }, [open])

  const timed = open.filter((t) => t.due).sort((a, b) => a.due.localeCompare(b.due) || a.priority - b.priority)
  const free = open.filter((t) => !t.due).sort((a, b) => a.priority - b.priority || String(a.created_at).localeCompare(String(b.created_at)))
  const groups = useMemo(() => {
    const g = []
    for (const t of timed) { const k = t.due < t0 ? 'late' : t.due; let x = g.find((y) => y.k === k); if (!x) g.push((x = { k, items: [] })); x.items.push(t) }
    return g
  }, [timed, t0])

  const stats = useMemo(() => {
    const days = Array.from({ length: 14 }, (_, i) => { const d = addDays(new Date(), i - 13); return { k: ymd(d), n: 0, frogs: 0, d } })
    const byPri = { 1: 0, 2: 0, 3: 0 }, set = new Set()
    for (const t of done) {
      if (!t.done_at) continue
      const k = ymd(new Date(t.done_at)); set.add(k)
      const x = days.find((y) => y.k === k)
      if (x) { x.n++; if (t.was_frog) x.frogs++; byPri[t.priority || 2]++ }
    }
    let streak = 0, cur = new Date(); if (!set.has(ymd(cur))) cur = addDays(cur, -1)
    while (set.has(ymd(cur))) { streak++; cur = addDays(cur, -1) }
    const week = days.slice(7).reduce((s, d) => s + d.n, 0), prev = days.slice(0, 7).reduce((s, d) => s + d.n, 0)
    return { days, byPri, streak, week, prev, today: days[13].n, frogs: days.reduce((s, d) => s + d.frogs, 0), max: Math.max(3, ...days.map((d) => d.n)) }
  }, [done])

  const add = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    create('tasks', { title: form.title.trim(), priority: form.priority, due: form.due, frog: form.frog })
    setForm({ ...form, title: '', frog: false })
  }
  const showTimed = filter !== 'free', showFree = filter !== 'timed'
  const totalPri = stats.byPri[1] + stats.byPri[2] + stats.byPri[3] || 1

  return (
    <section className="page focus">
      <div className="page-head"><h1>To-do</h1></div>
      <div className="cols">
        <div className="col-main">
          <div className="frog-card">
            <p className="k">Frog hari ini</p>
            {frog ? (
              <>
                <h2>{frog.t.title}</h2>
                <div className="frog-act">
                  <button className="btn solid" onClick={() => update('tasks', frog.t.id, { done: true })}>Selesai</button>
                  {!frog.manual && <button className="btn ghost" onClick={() => update('tasks', frog.t.id, { frog: true })}>Kunci sebagai frog</button>}
                  <span className="muted">{frog.manual ? 'Kerjakan ini sebelum yang lain.' : 'Saran: prioritas tertinggi dengan tenggat terdekat.'}</span>
                </div>
              </>
            ) : <h2 className="muted-h">Tidak ada tugas terbuka. Tambah satu di bawah.</h2>}
          </div>

          <form className="adder" onSubmit={add}>
            <input className="add-in" placeholder="Tugas baru, lalu Enter" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <div className="add-opts">
              <div className="seg" role="group" aria-label="Prioritas">
                {[1, 2, 3].map((p) => <button type="button" key={p} className={form.priority === p ? 'on' : ''} style={{ '--p': PRI[p].c }} onClick={() => setForm({ ...form, priority: p })}>P{p}</button>)}
              </div>
              <input type="date" className="date-in" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} aria-label="Tenggat" />
              <button type="button" className={`tog ${form.frog ? 'on' : ''}`} onClick={() => setForm({ ...form, frog: !form.frog })}>🐸 Frog</button>
              <button type="button" className="tog" onClick={() => openForm('task')}>Detail…</button>
              <button className="btn solid sm">Tambah</button>
            </div>
          </form>

          <Tabs tabs={[['all', 'Semua'], ['timed', 'Berjadwal'], ['free', 'Fleksibel']]} value={filter} onChange={setFilter} extra={<span className="count">{open.length} terbuka</span>} />
          {showTimed && groups.map((g) => (
            <div className="grp" key={g.k}>
              <h3 className={g.k === 'late' ? 'late' : ''}>{g.k === 'late' ? 'Terlewat' : g.k === t0 ? 'Hari ini' : g.k === tomorrow ? 'Besok' : label(g.k)}</h3>
              <ul>{g.items.map((t) => <TaskRow key={t.id} t={t} />)}</ul>
            </div>
          ))}
          {showFree && free.length > 0 && <div className="grp"><h3>Tanpa tenggat</h3><ul>{free.map((t) => <TaskRow key={t.id} t={t} />)}</ul></div>}
          {open.length === 0 && <Empty>Bersih. Nikmati jedanya.</Empty>}
        </div>

        <aside className="col-side">
          <div className="chips">
            <div className="chip"><b>{stats.today}</b><span>selesai hari ini</span></div>
            <div className="chip"><b>{stats.streak}<small>hari</small></b><span>streak</span></div>
            <div className="chip"><b>{stats.week}</b><span>{stats.week >= stats.prev ? '▲' : '▼'} 7 hari ({stats.prev} sebelumnya)</span></div>
            <div className="chip"><b>{stats.frogs}</b><span>frog tertelan</span></div>
          </div>
          <div className="card flat">
            <p className="k">Tugas selesai · 14 hari</p>
            <svg viewBox="0 0 300 130" className="chart" role="img" aria-label="Grafik tugas selesai per hari">
              {[0.5, 1].map((g) => <line key={g} x1="0" x2="300" y1={104 - g * 92} y2={104 - g * 92} className="grid" />)}
              {stats.days.map((d, i) => {
                const bw = 14, x = i * 21.4 + 3, h = (d.n / stats.max) * 92, hf = (d.frogs / stats.max) * 92
                return (
                  <g key={d.k} className="bar" style={{ '--i': i }}>
                    <rect x={x} y={104 - h} width={bw} height={Math.max(h, 2)} rx="3" fill={i === 13 ? 'var(--accent)' : 'rgba(var(--accent-rgb),.35)'} />
                    {hf > 0 && <rect x={x} y={104 - h} width={bw} height={hf} rx="3" fill="var(--p1)" />}
                    <text x={x + bw / 2} y="122" textAnchor="middle">{d.d.getDate()}</text>
                    <title>{label(d.k)}: {d.n} selesai{d.frogs ? `, ${d.frogs} frog` : ''}</title>
                  </g>
                )
              })}
            </svg>
            <p className="legend"><i style={{ background: 'var(--accent)' }} />Selesai <i style={{ background: 'var(--p1)' }} />Frog</p>
          </div>
          <div className="card flat">
            <p className="k">Komposisi prioritas selesai</p>
            {[1, 2, 3].map((p) => (
              <div className="pb" key={p}><span>{PRI[p].n}</span><div><i style={{ width: `${(stats.byPri[p] / totalPri) * 100}%`, background: PRI[p].c }} /></div><b>{stats.byPri[p]}</b></div>
            ))}
          </div>
          {done.length > 0 && (
            <div className="card flat">
              <button className="k lnk" onClick={() => setShowDone(!showDone)}>Riwayat selesai ({done.length}) {showDone ? '−' : '+'}</button>
              {showDone && <ul className="done-list">{[...done].sort((a, b) => String(b.done_at).localeCompare(String(a.done_at))).slice(0, 12).map((t) => <TaskRow key={t.id} t={t} />)}</ul>}
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}

export default function Page() {
  const { data } = useApp()
  if (!data) return <p className="muted pad">Memuat…</p>
  return <Body />
}
