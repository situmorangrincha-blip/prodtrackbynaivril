'use client'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/lib/store'
import { Panel, Tabs, Empty, CountUp } from '@/components/ui'
import PixelArt from '@/components/PixelArt'
import ListCard from '@/components/ListCard'
import SectionCard from '@/components/SectionCard'
import CalendarView from '@/components/CalendarView'
import ProgressBoard from '@/components/ProgressBoard'
import { BarChart } from '@/components/Charts'
import { TLink } from '@/components/Transition'
import { listStat, activity, pickFrog, pct } from '@/lib/calc'

const COLORS = { opini: '#8B6CFF', fiksi: '#22C3A6' }

function Dashboard() {
  const { data, select } = useApp()
  const router = useRouter()
  const [st, setSt] = useState('open')
  const [sec, setSec] = useState('all')
  const act = useMemo(() => activity(data.items, 14), [data.items])
  const stats = useMemo(() => data.lists.map((l) => ({ l, s: listStat(l, data.items) })), [data])
  const openN = stats.filter((x) => !x.s.complete).length
  const doneN = stats.length - openN
  const totalItems = data.items.length, doneItems = data.items.filter((i) => i.done).length
  const frog = pickFrog(data.lists, data.items)
  const shown = stats
    .filter(({ l, s }) => (sec === 'all' || l.section_id === sec) && (st === 'all' || (st === 'open' ? !s.complete : s.complete)))
    .sort((a, b) => Number(b.l.frog) - Number(a.l.frog) || a.l.priority - b.l.priority || (a.l.due || '9').localeCompare(b.l.due || '9'))
    .slice(0, 9)
  const tiles = [
    ['Eat-That-Frog', '/tasks', '#F0476E', frog ? `🐸 ${frog.title}` : 'Belum ada frog'],
    ['Kalender-Progress', '/tasks?v=kalender', '#FFB020', `${pct(doneItems, totalItems)}% item selesai · streak ${act.streak} hari`],
    ['Tulisan', '/writing', '#8B6CFF', `${data.posts.length} tulisan`],
  ]

  return (
    <div className="dash">
      <Panel icon="🌸" title="Sections" actions={<button className="addrow" onClick={() => select('section')}>+ Section</button>}>
        <div className="grid g5">
          {data.sections.map((s, i) => <SectionCard key={s.id} s={s} idx={i} active={sec === s.id} onOpen={() => setSec(sec === s.id ? 'all' : s.id)} />)}
        </div>
        {!data.sections.length && <Empty action={<button className="btn ghost xs" onClick={() => select('section')}>Buat section</button>}>Belum ada section.</Empty>}
      </Panel>

      <div className="row2">
        <Panel icon="📊" title="Grafik-Selesai">
          <BarChart days={act.days} max={act.max} />
          <div className="kpis">
            <div><b><CountUp to={act.total} /></b><span>item / 14 hari</span></div>
            <div><b><CountUp to={act.streak} /></b><span>hari streak</span></div>
            <div><b><CountUp to={pct(doneItems, totalItems)} suffix="%" /></b><span>total progres</span></div>
          </div>
        </Panel>
        <Panel icon="📈" title="Progress-Board"><ProgressBoard /></Panel>
      </div>

      <Panel icon="✅" title="To-do-Lists" actions={<button className="addrow" onClick={() => select('list')}>+ To-do list</button>}>
        <Tabs tabs={[['open', `Berjalan (${openN})`], ['done', `Selesai (${doneN})`], ['all', 'Semua']]} value={st} onChange={setSt}
          extra={sec !== 'all' ? <button className="chipf on" onClick={() => setSec('all')}>{data.sections.find((s) => s.id === sec)?.name} ×</button> : null} />
        {shown.length ? <div className="grid g3 lgrid">{shown.map(({ l }, i) => <ListCard key={l.id} list={l} idx={i} />)}</div>
          : <Empty action={<button className="btn ghost xs" onClick={() => select('list')}>Buat to-do list</button>}>Belum ada to-do list di sini.</Empty>}
        {stats.length > 9 && <p className="more-l"><TLink href="/tasks" color="var(--accent)" label="To-do Lists">Lihat semua →</TLink></p>}
      </Panel>

      <div className="tiles three">
        {tiles.map(([n, h, c, s], i) => (
          <TLink key={h} href={h} color={c} label={n.replace(/-/g, ' ')} className="card tile" style={{ '--i': i }}>
            <div className="cover"><PixelArt seed={n} color={c} /></div>
            <div className="cbody"><h3>{n}</h3><p className="muted">{s}</p></div>
          </TLink>
        ))}
      </div>

      <Panel icon="📓" title="Tulisan-Terbaru" actions={<button className="addrow" onClick={() => select('post', null, { kind: 'opini' })}>+ Tulisan</button>}>
        {data.posts.length ? (
          <div className="grid g5">
            {data.posts.slice(0, 5).map((p, i) => (
              <button key={p.id} className="card acard" style={{ '--c': COLORS[p.kind] || '#8B6CFF', '--i': i }} onClick={() => router.push(`/writing?k=${p.kind}`)}>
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

      <Panel icon="🗓️" title="Kalender-Progress"><CalendarView compact /></Panel>
    </div>
  )
}

export default function Home() {
  const { data } = useApp()
  if (!data) return <p className="muted pad">Memuat…</p>
  return <Dashboard />
}
