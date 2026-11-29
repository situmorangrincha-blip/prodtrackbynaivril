'use client'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import { Panel } from './ui'
import { PRI } from './ListCard'
import { ACCENTS } from '@/lib/theme'

let k = 0
const key = () => 'k' + ++k

function ListForm({ id, init }) {
  const { data, saveList, remove, clearSel, notify } = useApp()
  const cur = id ? data.lists.find((l) => l.id === id) : null
  const [v, setV] = useState({
    title: cur?.title || init.title || '', section_id: cur?.section_id ?? init.section_id ?? (data.sections[0]?.id || ''),
    priority: cur?.priority || 2, due: cur?.due || '', note: cur?.note || '', frog: !!cur?.frog,
  })
  const [items, setItems] = useState(() => (cur ? data.items.filter((i) => i.list_id === id).map((i) => ({ id: i.id, text: i.text, done: i.done, key: i.id })) : []))
  const [draft, setDraft] = useState('')
  const [err, setErr] = useState('')
  const set = (a, b) => setV((o) => ({ ...o, [a]: b }))
  const addDraft = () => { const t = draft.trim(); if (!t) return; setItems((a) => [...a, { text: t, done: false, key: key() }]); setDraft('') }
  const save = async (e) => {
    e.preventDefault()
    if (!v.title.trim()) return setErr('Judul wajib diisi.')
    const pending = draft.trim() ? [...items, { text: draft.trim(), done: false }] : items
    await saveList(id, { ...v, title: v.title.trim(), section_id: v.section_id || null }, pending.filter((i) => i.text.trim()))
    notify(id ? 'Perubahan tersimpan.' : 'To-do list dibuat.'); clearSel()
  }
  return (
    <form className="eside" onSubmit={save}>
      <label className="fld"><span>Nama to-do list</span><input className="field" value={v.title} onChange={(e) => set('title', e.target.value)} placeholder="mis. Kunjungan toko minggu ini" autoFocus={!id} /></label>
      <label className="fld"><span>Section</span>
        <select className="field" value={v.section_id || ''} onChange={(e) => set('section_id', e.target.value)}>
          <option value="">Tanpa section</option>
          {data.sections.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
        </select>
      </label>
      <div className="fld"><span>Prioritas</span>
        <div className="seg wide">{[1, 2, 3].map((p) => <button type="button" key={p} className={v.priority === p ? 'on' : ''} style={{ '--p': PRI[p].c }} onClick={() => set('priority', p)}>P{p}</button>)}</div>
      </div>
      <label className="fld"><span>Tenggat (opsional)</span><input type="date" className="field" value={v.due || ''} onChange={(e) => set('due', e.target.value)} /></label>
      <div className="fld"><span>Item di dalam kotak ({items.length})</span>
        <ul className="eitems">
          {items.map((it, i) => (
            <li key={it.key}>
              <input type="checkbox" checked={!!it.done} onChange={(e) => setItems((a) => a.map((x, j) => (j === i ? { ...x, done: e.target.checked } : x)))} aria-label="Selesai" />
              <input className="field xs" value={it.text} onChange={(e) => setItems((a) => a.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
              <button type="button" className="icon-btn sm" onClick={() => setItems((a) => a.filter((_, j) => j !== i))} aria-label="Hapus item">×</button>
            </li>
          ))}
        </ul>
        <div className="eadd">
          <input className="field sm" value={draft} placeholder="+ item baru, Enter" onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addDraft() } }} />
          <button type="button" className="btn ghost xs" onClick={addDraft}>Tambah</button>
        </div>
      </div>
      <label className="fld"><span>Catatan</span><textarea className="field" value={v.note} onChange={(e) => set('note', e.target.value)} rows={2} /></label>
      <label className="chkrow"><input type="checkbox" checked={v.frog} onChange={(e) => set('frog', e.target.checked)} /><span>🐸 Jadikan frog (tugas terberat)</span></label>
      {err && <p className="err">{err}</p>}
      <div className="frow">
        <button className="btn solid sm">{id ? 'Simpan perubahan' : 'Buat to-do list'}</button>
        {id && <button type="button" className="btn ghost sm danger" onClick={() => { if (confirm('Hapus to-do list ini beserta itemnya?')) { remove('lists', id); clearSel() } }}>Hapus</button>}
      </div>
    </form>
  )
}

function SectionForm({ id }) {
  const { data, create, update, remove, clearSel, notify } = useApp()
  const cur = id ? data.sections.find((s) => s.id === id) : null
  const [v, setV] = useState({ name: cur?.name || '', icon: cur?.icon || '📁', color: cur?.color || ACCENTS[0][1] })
  const [err, setErr] = useState('')
  const save = (e) => {
    e.preventDefault()
    if (!v.name.trim()) return setErr('Nama wajib diisi.')
    const row = { ...v, name: v.name.trim() }
    if (id) update('sections', id, row); else create('sections', row)
    notify(id ? 'Section diperbarui.' : 'Section dibuat.'); clearSel()
  }
  return (
    <form className="eside" onSubmit={save}>
      <label className="fld"><span>Nama section</span><input className="field" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} autoFocus={!id} placeholder="mis. Kunjungan Toko" /></label>
      <label className="fld"><span>Ikon (emoji)</span><input className="field" value={v.icon} maxLength={4} onChange={(e) => setV({ ...v, icon: e.target.value })} /></label>
      <div className="fld"><span>Warna</span>
        <div className="swatches">
          {ACCENTS.map(([n, c]) => <button type="button" key={c} className={`sw ${v.color.toLowerCase() === c.toLowerCase() ? 'on' : ''}`} style={{ '--c': c }} title={n} aria-label={n} onClick={() => setV({ ...v, color: c })} />)}
        </div>
      </div>
      {err && <p className="err">{err}</p>}
      <div className="frow">
        <button className="btn solid sm">{id ? 'Simpan' : 'Buat section'}</button>
        {id && <button type="button" className="btn ghost sm danger" onClick={() => { if (confirm('Hapus section? To-do list di dalamnya tetap ada, tanpa section.')) { remove('sections', id); clearSel() } }}>Hapus</button>}
      </div>
    </form>
  )
}

function PostForm({ id, init }) {
  const { data, create, update, remove, clearSel, notify } = useApp()
  const cur = id ? data.posts.find((p) => p.id === id) : null
  const [v, setV] = useState({ title: cur?.title || '', body: cur?.body || '', kind: cur?.kind || init.kind || 'opini' })
  const [err, setErr] = useState('')
  const save = (e) => {
    e.preventDefault()
    if (!v.title.trim()) return setErr('Judul wajib diisi.')
    const row = { ...v, title: v.title.trim() }
    if (id) update('posts', id, row); else create('posts', row)
    notify('Tulisan tersimpan.'); clearSel()
  }
  return (
    <form className="eside" onSubmit={save}>
      <div className="seg wide">{['opini', 'fiksi'].map((k) => <button type="button" key={k} className={v.kind === k ? 'on' : ''} onClick={() => setV({ ...v, kind: k })}>{k}</button>)}</div>
      <input className="field" placeholder="Judul" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} autoFocus={!id} />
      <textarea className="field tall" placeholder="Mulai menulis. Pisahkan paragraf dengan baris kosong." value={v.body} onChange={(e) => setV({ ...v, body: e.target.value })} rows={12} />
      {err && <p className="err">{err}</p>}
      <div className="frow">
        <button className="btn solid sm">Simpan tulisan</button>
        {id && <button type="button" className="btn ghost sm danger" onClick={() => { if (confirm('Hapus tulisan ini?')) { remove('posts', id); clearSel() } }}>Hapus</button>}
      </div>
    </form>
  )
}

const TITLE = { list: ['📝', 'To-do list'], section: ['🗂️', 'Section'], post: ['✍️', 'Tulisan'] }

export default function Editor() {
  const { sel, clearSel } = useApp()
  if (!sel) return null
  const [ic, name] = TITLE[sel.kind]
  return (
    <Panel icon={ic} title={`${sel.id ? 'Ubah' : 'Baru'}: ${name}`} className="editor-panel" collapsible={false}
      actions={<button className="icon-btn sm" onClick={clearSel} aria-label="Tutup editor">×</button>}>
      <div key={sel.n}>
        {sel.kind === 'list' && <ListForm id={sel.id} init={sel.init} />}
        {sel.kind === 'section' && <SectionForm id={sel.id} />}
        {sel.kind === 'post' && <PostForm id={sel.id} init={sel.init} />}
      </div>
    </Panel>
  )
}
