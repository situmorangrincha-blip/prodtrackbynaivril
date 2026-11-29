'use client'
import { useEffect, useState } from 'react'
import { useApp } from '@/lib/store'
import { Tabs, Empty, Panel } from '@/components/ui'
import ListCard from '@/components/ListCard'
import SectionCard from '@/components/SectionCard'
import CalendarView from '@/components/CalendarView'
import ProgressBoard from '@/components/ProgressBoard'
import { BarChart } from '@/components/Charts'
import { listStat, activity } from '@/lib/calc'

function Body() {
  const { data, select } = useApp()
  const [view, setView] = useState('kartu')
  const [sec, setSec] = useState('all')
  const [st, setSt] = useState('open')
  useEffect(() => { const v = new URLSearchParams(location.search).get('v'); if (v === 'kalender' || v === 'grafik') setView(v) }, [])

  const rows = data.lists.map((l) => ({ l, s: listStat(l, data.items) }))
    .filter(({ l, s }) => (sec === 'all' || (sec === 'none' ? !l.section_id : l.section_id === sec)) && (st === 'all' || (st === 'open' ? !s.complete : s.complete)))
    .sort((a, b) => Number(b.l.frog) - Number(a.l.frog) || a.l.priority - b.l.priority || (a.l.due || '9').localeCompare(b.l.due || '9'))
  const act = activity(data.items, 14)

  return (
    <section className="page">
      <div className="page-head">
        <h1>To-do Lists</h1>
        <button className="btn solid sm" onClick={() => select('list')}>+ To-do list baru</button>
      </div>
      <Tabs tabs={[['kartu', '🗃️ Kartu'], ['kalender', '📅 Kalender'], ['grafik', '📊 Grafik']]} value={view} onChange={setView} />

      {view === 'kartu' && (
        <>
          <div className="chips-row">
            <button className={`chipf ${sec === 'all' ? 'on' : ''}`} onClick={() => setSec('all')}>Semua section</button>
            {data.sections.map((s) => <button key={s.id} className={`chipf ${sec === s.id ? 'on' : ''}`} style={{ '--c': s.color }} onClick={() => setSec(s.id)}>{s.icon} {s.name}</button>)}
            <button className={`chipf ${sec === 'none' ? 'on' : ''}`} onClick={() => setSec('none')}>Tanpa section</button>
          </div>
          <Tabs tabs={[['open', 'Berjalan'], ['done', 'Selesai'], ['all', 'Semua']]} value={st} onChange={setSt} extra={<span className="count">{rows.length} list</span>} />
          {rows.length ? (
            <div className="grid g3 lgrid">{rows.map(({ l }, i) => <ListCard key={l.id} list={l} idx={i} />)}</div>
          ) : <Empty action={<button className="btn ghost xs" onClick={() => select('list')}>Buat to-do list</button>}>Belum ada to-do list di sini.</Empty>}
        </>
      )}
      {view === 'kalender' && <Panel icon="📅" title="Kalender-Progress" collapsible={false}><CalendarView /></Panel>}
      {view === 'grafik' && (
        <div className="row2 even">
          <Panel icon="📊" title="Item-Selesai · 14 hari" collapsible={false}><BarChart days={act.days} max={act.max} /><p className="muted sm">{act.total} item dicentang dalam 14 hari · streak {act.streak} hari</p></Panel>
          <Panel icon="📈" title="Progress-Board" collapsible={false}><ProgressBoard /></Panel>
        </div>
      )}
    </section>
  )
}
export default function Page() {
  const { data } = useApp()
  if (!data) return <p className="muted pad">Memuat…</p>
  return <Body />
}
