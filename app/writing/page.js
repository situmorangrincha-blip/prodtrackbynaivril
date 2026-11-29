'use client'
import { useEffect, useState } from 'react'
import Overlay from '@/components/Overlay'
import { useApp } from '@/lib/store'
import { Tabs, Empty } from '@/components/ui'

const fmt = (s) => new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const words = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0)

function Body() {
  const { data, select } = useApp()
  const [reading, setReading] = useState(null)
  const [filter, setFilter] = useState('semua')
  useEffect(() => { const k = new URLSearchParams(location.search).get('k'); if (k === 'opini' || k === 'fiksi') setFilter(k) }, [])
  const list = data.posts.filter((p) => filter === 'semua' || p.kind === filter)

  return (
    <section className="page writing">
      <div className="page-head">
        <h1>Tulisan</h1>
        <button className="btn solid sm" onClick={() => select('post', null, { kind: filter === 'fiksi' ? 'fiksi' : 'opini' })}>+ Tulis baru</button>
      </div>
      <Tabs tabs={[['semua', 'Semua'], ['opini', 'Opini'], ['fiksi', 'Fiksi']]} value={filter} onChange={setFilter} extra={<span className="count">{data.posts.length} tulisan</span>} />
      {list.length === 0 && <Empty>Belum ada tulisan.</Empty>}
      <ul className="plist">
        {list.map((p, i) => (
          <li key={p.id} style={{ '--i': i }}>
            <button className="prow" onClick={() => setReading(p)}>
              <span className={`kind ${p.kind}`}>{p.kind}</span>
              <span className="ptitle">{p.title}</span>
              <span className="pex">{p.body.slice(0, 150)}{p.body.length > 150 ? '…' : ''}</span>
              <span className="pmeta">{fmt(p.created_at)} · {Math.max(1, Math.round(words(p.body) / 200))} menit baca</span>
            </button>
          </li>
        ))}
      </ul>
      {reading && (
        <Overlay side wide onClose={() => setReading(null)}>
          <article className="read">
            <span className={`kind ${reading.kind}`}>{reading.kind}</span>
            <h2>{reading.title}</h2>
            <p className="pmeta">{fmt(reading.created_at)}</p>
            <div className="body">{reading.body.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}</div>
            <div className="wfoot"><button className="btn ghost sm" onClick={() => { select('post', reading.id); setReading(null) }}>Edit</button></div>
          </article>
        </Overlay>
      )}
    </section>
  )
}
export default function Page() {
  const { data } = useApp()
  if (!data) return <p className="muted pad">Memuat…</p>
  return <Body />
}
