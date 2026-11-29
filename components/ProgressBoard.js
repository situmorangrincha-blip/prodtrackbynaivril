'use client'
import { useMemo, useState } from 'react'
import { useApp } from '@/lib/store'
import { Tabs, Empty } from './ui'
import { HBars } from './Charts'
import { listStat, sectionStat, dayStat } from '@/lib/calc'
import { HARI, ymd, addDays, weekStart } from '@/lib/dates'

// Progress bar dengan 3 sudut pandang: per list, per hari, per section
export default function ProgressBoard({ initial = 'list' }) {
  const { data } = useApp()
  const [tab, setTab] = useState(initial)
  const rows = useMemo(() => {
    if (tab === 'list') {
      return data.lists.map((l) => ({ l, s: listStat(l, data.items) }))
        .sort((a, b) => Number(a.s.complete) - Number(b.s.complete) || b.s.pct - a.s.pct).slice(0, 8)
        .map(({ l, s }) => ({ key: l.id, name: l.title, pct: s.pct, sub: s.total ? `${s.done}/${s.total} item` : s.complete ? 'selesai' : 'belum', color: data.sections.find((x) => x.id === l.section_id)?.color }))
    }
    if (tab === 'hari') {
      const ws = weekStart(new Date())
      return Array.from({ length: 7 }, (_, i) => { const d = addDays(ws, i), k = ymd(d), s = dayStat(k, data.lists, data.items); return { key: k, name: `${HARI[d.getDay()]} ${d.getDate()}`, pct: s.pct, sub: s.total ? `${s.done}/${s.total} · ✓${s.acts}` : s.acts ? `✓${s.acts} dicentang` : 'kosong', color: k === ymd(new Date()) ? 'var(--accent)' : 'rgba(var(--accent-rgb),.6)' } })
    }
    return data.sections.map((s) => { const st = sectionStat(s, data.lists, data.items); return { key: s.id, name: `${s.icon} ${s.name}`, pct: st.pct, sub: `${st.done}/${st.total} item`, color: s.color } })
  }, [tab, data])
  return (
    <>
      <Tabs tabs={[['list', 'Per list'], ['hari', 'Per hari'], ['section', 'Per section']]} value={tab} onChange={setTab} />
      {rows.length ? <HBars key={tab} rows={rows} /> : <Empty>Belum ada data. Buat to-do list pertama dari sidebar.</Empty>}
    </>
  )
}
