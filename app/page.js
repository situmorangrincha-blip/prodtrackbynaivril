'use client'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/lib/store'
import { Panel, Tabs, Empty } from '@/components/ui'
import PixelArt from '@/components/PixelArt'
import { TLink } from '@/components/Transition'
import { PRI } from '@/components/TaskRow'
import { taskStats, pickFrog } from '@/lib/stats'
import { HARI, BLN, ymd, addDays, weekStart, today, label } from '@/lib/dates'

const COLORS = { opini: '#8B6CFF', fiksi: '#22C3A6' }

function Weekly() {
  const { data, update } = useApp()
  const [mode, setMode] = useState('week')
  const [off, setOff] = useState(0)
  const t0 = today()
  const base = mode === 'week' ? addDays(weekStart(new Date()), off * 7) : new Date(new Date().getFullYear(), new Date().getMonth() + off, 1)
  const days = useMemo(() => {
    if (mode === 'week') return Array.from({ length: 7 }, (_, i) => addDays(base, i))
    const first = weekStart(base), end = new Date(base.getFullYear(), base.getMonth() + 1, 0)
    const n = Math.ceil(((end - first) / 864e5 + 1) / 7) * 7
    return Array.from({ length: n }, (_, i) => addDays(first, i))
  }, [mode, off]) // eslint-disable-line
  const title = mode === 'week' ? `${days[0].getDate()} ${BLN[days[0].getMonth()]} – ${days[6].getDate()} ${BLN[days[6].getMonth()]} ${days[6].getFullYear()}` : `${BLN[base.getMonth()]} ${base.getFullYear()}`
  const by = (k) => data.tasks.filter((t) => t.due === k)

  return (
    <Panel icon="🗓️" title="Weekly-Overview" className="weekly">
      <div className="wk-head">
        <Tabs tabs={[['week', 'Minggu ini'], ['month', 'Bulan ini']]} value={mode} onChange={(m) => { setMode(m); setOff(0) }} />
        <div className="wk-nav">
          <b>{title}</b>
          <button className="icon-btn sm" onClick={() => setOff(off - 1)} aria-label="Sebelumnya">‹</button>
          <button className="btn ghost xs" onClick={() => setOff(0)}>Hari ini</button>
          <button className="icon-btn sm" onClick={() => setOff(off + 1)} aria-label="Berikutnya">›</button>
        </div>
      </div>
      <div className={`cal ${mode}`}>
        {days.slice(0, 7).map((d) => <div key={d.getDay()} className="dow">{HARI[d.getDay()]}</div>)}
        {days.map((d) => {
          const k = ymd(d), ts = by(k), muted = mode === 'month' && d.getMonth() !== base.getMonth()
          return (
            <div key={k} className={`day ${k === t0 ? 'now' : ''} ${muted ? 'dim' : ''}`}>
              <span className="dn">{d.getDate()}</span>
              {(mode === 'week' ? ts : ts.slice(0, 2)).map((t) => (
                <div key={t.id} className={`wtask ${t.done ? 'is-done' : k < t0 ? 'late' : ''}`}>
                  <p>{t.title}</p>
                  {mode === 'week' && <button onClick={() => update('tasks', t.id, { done: !t.done })}>{t.done ? 'Selesai ✓' : 'Tandai selesai'}</button>}
                </div>
              ))}
              {mode === 'month' && ts.length > 2 && <small className="more">+{ts.length - 2}</small>}
            </div>
          )
        })}
      </div>
    </Panel>
  )
}


function Dashboard() {
  const { data, openForm, update } = useApp()
  const router = useRouter()
  const [tt, setTt] = useState('open')
  const t0 = today()
  const open = data.tasks.filter((t) => !t.done)
  const done = data.tasks.filter((t) => t.done)
  const st = useMemo(() => taskStats(data.tasks), [data.tasks])
  const frog = pickFrog(open)
  const late = open.filter((t) => t.due && t.due < t0)
  const dueToday = open.filter((t) => t.due === t0)
  const list = (tt === 'open'
    ? [...open].sort((a, b) => a.priority - b.priority || (a.due || '9').localeCompare(b.due || '9'))
    : [...done].sort((a, b) => String(b.done_at).localeCompare(String(a.done_at)))
  ).slice(0, 6)
  const cards = [
    ['frog', '#F0476E', '🐸', 'Frog hari ini', [['b1', 'Prioritas', frog ? `P${frog.priority}` : '–'], ['b2', 'Tenggat', frog?.due ? label(frog.due) : 'Fleksibel'], ['b3', 'Terbuka', open.length]], frog ? frog.title : 'Belum ada'],
    ['hari', '#FFB020', '📅', 'Hari-Ini', [['b1', 'Jatuh tempo', dueToday.length], ['b2', 'Selesai hari ini', st.today], ['b3', 'Telat', late.length]]],
    ['streak', '#22C3A6', '🔥', 'Streak', [['b1', 'Beruntun', `${st.streak} hari`], ['b2', 'Selesai 7 hari', st.week], ['b3', 'Total selesai', done.length]]],
    ['opini', '#8B6CFF', '💭', 'Opini', [['b1', 'Tulisan', data.posts.filter((p) => p.kind === 'opini').length], ['b2', 'Terbaru', data.posts.find((p) => p.kind === 'opini')?.title?.slice(0, 14) || '–']]],
    ['fiksi', '#22C3A6', '📖', 'Fiksi', [['b1', 'Cerita', data.posts.filter((p) => p.kind === 'fiksi').length], ['b2', 'Terbaru', data.posts.find((p) => p.kind === 'fiksi')?.title?.slice(0, 14) || '–']]],
  ]
  const tiles = [
    ['Eat-That-Frog', '/tasks', '#F0476E', `${open.length} tugas terbuka · ${late.length} telat`],
    ['Opini', '/writing?k=opini', '#8B6CFF', `${data.posts.filter((p) => p.kind === 'opini').length} tulisan opini`],
    ['Fiksi', '/writing?k=fiksi', '#22C3A6', `${data.posts.filter((p) => p.kind === 'fiksi').length} cerita fiksi`],
  ]

  return (
    <div className="dash">
      <Panel icon="🌸" title="Fokus-Hari-Ini" actions={<button className="addrow" onClick={() => openForm('task')}>+ Tugas</button>}>
        <div className="grid g5">
          {cards.map(([id, c, ic, name, stats, sub]) => (
            <button key={id} className="card acard" style={{ '--c': c }} onClick={() => router.push(id === 'opini' || id === 'fiksi' ? `/writing?k=${id}` : '/tasks')}>
              <div className="cover"><PixelArt seed={id} color={c} /></div>
              <div className="cbody">
                <h3><span aria-hidden="true">{ic}</span> {name}</h3>
                {sub && <p className="stat"><b>{sub}</b></p>}
                {stats.map(([cl, k, v]) => <p key={k} className="stat"><i className={cl} />{k} <b>{v}</b></p>)}
              </div>
            </button>
          ))}
        </div>
      </Panel>

      <div className="row2">
        <Panel icon="📊" title="Grafik-Selesai">
          <svg viewBox="0 0 300 130" className="chart" role="img" aria-label="Tugas selesai 14 hari">
            {[0.5, 1].map((g) => <line key={g} x1="0" x2="300" y1={104 - g * 92} y2={104 - g * 92} className="grid" />)}
            {st.days.map((d, i) => {
              const bw = 14, x = i * 21.4 + 3, h = (d.n / st.max) * 92, hf = (d.frogs / st.max) * 92
              return (
                <g key={d.k} className="bar" style={{ '--i': i }}>
                  <rect x={x} y={104 - h} width={bw} height={Math.max(h, 2)} rx="3" fill={i === 13 ? 'var(--accent)' : 'rgba(var(--accent-rgb),.35)'} />
                  {hf > 0 && <rect x={x} y={104 - h} width={bw} height={hf} rx="3" fill="var(--p1)" />}
                  <text x={x + bw / 2} y="122" textAnchor="middle">{d.d.getDate()}</text>
                  <title>{label(d.k)}: {d.n} selesai</title>
                </g>
              )
            })}
          </svg>
          <p className="legend"><i style={{ background: 'var(--accent)' }} />Selesai <i style={{ background: 'var(--p1)' }} />Frog</p>
        </Panel>
        <Panel icon="✅" title="To-do" actions={<button className="addrow" onClick={() => openForm('task')}>+ Tugas</button>}>
          <Tabs tabs={[['open', 'Berjalan'], ['done', 'Selesai']]} value={tt} onChange={setTt} />
          {list.length ? (
            <div className="grid g3">
              {list.map((t) => (
                <article key={t.id} className={`card gcard ${t.done ? 'is-ach' : ''}`}>
                  <div className="ctop"><h3>{t.title}</h3><button className="icon-btn sm" onClick={() => openForm('task', t)} aria-label="Ubah">✎</button></div>
                  <p className="chip-line"><span style={{ color: PRI[t.priority || 2].c }}>●</span> {PRI[t.priority || 2].n}{t.frog ? ' · 🐸' : ''}{t.due ? ` · ${label(t.due)}` : ' · fleksibel'}{t.due && t.due < t0 && !t.done ? ' · telat' : ''}</p>
                  <div className="crow"><button className="btn ghost xs" onClick={() => update('tasks', t.id, { done: !t.done })}>{t.done ? 'Buka lagi' : '✓ Selesai'}</button></div>
                </article>
              ))}
            </div>
          ) : <Empty>{tt === 'open' ? 'Belum ada tugas. Tambah satu.' : 'Belum ada yang selesai.'}</Empty>}
        </Panel>
      </div>

      <div className="tiles three">
        {tiles.map(([n, h, c, s]) => (
          <TLink key={h} href={h} color={c} label={n.replace('-', ' ')} className="card tile">
            <div className="cover"><PixelArt seed={n} color={c} /></div>
            <div className="cbody"><h3>{n}</h3><p className="muted">{s}</p></div>
          </TLink>
        ))}
      </div>

      <Panel icon="📓" title="Tulisan-Terbaru" actions={<button className="addrow" onClick={() => openForm('post', { kind: 'opini' })}>+ Tulisan</button>}>
        {data.posts.length ? (
          <div className="grid g5">
            {data.posts.slice(0, 5).map((p) => (
              <button key={p.id} className="card acard" style={{ '--c': COLORS[p.kind] || '#8B6CFF' }} onClick={() => router.push(`/writing?k=${p.kind}`)}>
                <div className="cover"><PixelArt seed={p.id} color={COLORS[p.kind] || '#8B6CFF'} /></div>
                <div className="cbody">
                  <h3>{p.title}</h3>
                  <p className="stat"><i className="b1" />{p.kind}</p>
                  <p className="stat muted">{p.body.slice(0, 40)}{p.body.length > 40 ? '…' : ''}</p>
                </div>
              </button>
            ))}
          </div>
        ) : <Empty>Belum ada tulisan. Mulai satu dari Quick-Add.</Empty>}
      </Panel>

      <Weekly />
    </div>
  )
}

export default function Home() {
  const { data } = useApp()
  if (!data) return <p className="muted pad">Memuat…</p>
  return <Dashboard />
}
