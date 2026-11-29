'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)
const newId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16)
const EMPTY = { sections: [], lists: [], items: [], posts: [] }
const LS = 'sb_local2'
const SEEDED = 'sb_seeded2'
const SEED = [
  { id: 'sec-kerja', name: 'Kerja / Sales', icon: '💼', color: '#F0476E' },
  { id: 'sec-pribadi', name: 'Personal', icon: '🌿', color: '#22C3A6' },
  { id: 'sec-belajar', name: 'Belajar', icon: '📚', color: '#8B6CFF' },
  { id: 'sec-sehat', name: 'Kesehatan', icon: '💪', color: '#FFB020' },
  { id: 'sec-uang', name: 'Keuangan', icon: '💰', color: '#35D6F5' },
]
const readLocal = () => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(LS) || '{}') } } catch { return EMPTY } }
const count = (d) => d.sections.length + d.lists.length + d.items.length + d.posts.length

export function AppProvider({ children }) {
  const [data, setData] = useState(null)
  const [mode, setMode] = useState('loading') // loading | db | local
  const [problem, setProblem] = useState('')
  const [hasLocal, setHasLocal] = useState(false)
  const [toast, setToast] = useState('')
  const [sel, setSel] = useState(null) // { kind: 'list'|'section'|'post', id?, init? }
  const modeRef = useRef('loading')
  modeRef.current = mode
  const dataRef = useRef(null)
  dataRef.current = data

  const notify = useCallback((m) => { setToast(m); setTimeout(() => setToast(''), 3500) }, [])
  const api = useCallback(async (method, body, qs = '') => {
    const r = await fetch('/api/data' + qs, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(d.error || 'Gagal menyimpan.')
    return d
  }, [])

  const seedIfEmpty = useCallback(async (d, m) => {
    let seeded = false
    try { seeded = !!localStorage.getItem(SEEDED) } catch {}
    if (seeded || d.sections.length || d.lists.length) return d
    try { localStorage.setItem(SEEDED, '1') } catch {}
    const rows = SEED.map((s, i) => ({ ...s, created_at: new Date(Date.now() + i).toISOString() }))
    if (m === 'db') for (const s of SEED) { try { await api('POST', { table: 'sections', row: s }) } catch {} }
    return { ...d, sections: rows }
  }, [api])

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/data', { cache: 'no-store' })
      const d = await r.json().catch(() => ({}))
      if (r.ok) {
        setMode('db'); setProblem('')
        setData(await seedIfEmpty({ ...EMPTY, ...d }, 'db'))
        setHasLocal(count(readLocal()) > 0)
        return
      }
      setProblem(d.nodb ? '' : d.error || 'Database bermasalah.')
    } catch { setProblem('Tidak bisa menghubungi server.') }
    setMode('local'); setData(await seedIfEmpty(readLocal(), 'local'))
  }, [seedIfEmpty])
  useEffect(() => { load() }, [load])

  useEffect(() => { // mode browser: simpan ke localStorage
    if (mode === 'local' && data) { try { localStorage.setItem(LS, JSON.stringify(data)) } catch {} }
  }, [mode, data])

  const create = useCallback(async (table, row) => {
    const id = row.id || newId()
    const tmp = { created_at: new Date().toISOString(), done: false, done_at: null, ...row, id }
    setData((d) => {
      const base = table === 'lists' && row.frog ? d.lists.map((x) => ({ ...x, frog: false })) : d[table]
      return { ...d, [table]: table === 'posts' ? [tmp, ...base] : [...base, tmp] }
    })
    if (modeRef.current !== 'db') return id
    try {
      const { row: saved } = await api('POST', { table, row: { ...row, id } })
      setData((d) => ({ ...d, [table]: d[table].map((x) => (x.id === id ? saved : x)) }))
    } catch (e) { setData((d) => ({ ...d, [table]: d[table].filter((x) => x.id !== id) })); notify(e.message) }
    return id
  }, [api, notify])

  const update = useCallback(async (table, id, patch) => {
    setData((d) => ({
      ...d,
      [table]: d[table].map((x) => {
        if (x.id !== id) return table === 'lists' && patch.frog === true ? { ...x, frog: false } : x
        const n = { ...x, ...patch }
        if ((table === 'lists' || table === 'items') && 'done' in patch && !!patch.done !== !!x.done) n.done_at = patch.done ? new Date().toISOString() : null
        return n
      }),
    }))
    if (modeRef.current !== 'db') return
    try {
      const { row } = await api('PATCH', { table, id, patch })
      if (row) setData((d) => ({ ...d, [table]: d[table].map((x) => (x.id === id ? row : x)) }))
    } catch (e) { notify(e.message); load() }
  }, [api, notify, load])

  const remove = useCallback(async (table, id) => {
    setData((d) => {
      const n = { ...d, [table]: d[table].filter((x) => x.id !== id) }
      if (table === 'lists') n.items = d.items.filter((i) => i.list_id !== id)
      if (table === 'sections') n.lists = d.lists.map((l) => (l.section_id === id ? { ...l, section_id: null } : l))
      return n
    })
    if (modeRef.current !== 'db') return
    try { await api('DELETE', null, `?table=${table}&id=${id}`) } catch (e) { notify(e.message); load() }
  }, [api, notify, load])

  // simpan list beserta itemnya (baru atau ubah)
  const saveList = useCallback(async (id, fields, items) => {
    if (!id) {
      const lid = await create('lists', fields)
      for (const it of items) { const iid = await create('items', { list_id: lid, text: it.text }); if (it.done) await update('items', iid, { done: true }) }
      return lid
    }
    await update('lists', id, fields)
    const cur = (dataRef.current?.items || []).filter((i) => i.list_id === id)
    const keep = new Set(items.filter((i) => i.id).map((i) => i.id))
    for (const c of cur) if (!keep.has(c.id)) await remove('items', c.id)
    for (const it of items) {
      if (!it.id) { const iid = await create('items', { list_id: id, text: it.text }); if (it.done) await update('items', iid, { done: true }) }
      else {
        const o = cur.find((c) => c.id === it.id)
        if (o && o.text !== it.text) await update('items', it.id, { text: it.text })
        if (o && !!o.done !== !!it.done) await update('items', it.id, { done: !!it.done })
      }
    }
    return id
  }, [create, update, remove])

  const importLocal = useCallback(async () => {
    const l = readLocal()
    try {
      for (const s of l.sections) await api('POST', { table: 'sections', row: s }).catch(() => {})
      for (const x of l.lists) { await api('POST', { table: 'lists', row: x }); if (x.done) await api('PATCH', { table: 'lists', id: x.id, patch: { done: true } }) }
      for (const i of l.items) { await api('POST', { table: 'items', row: i }); if (i.done) await api('PATCH', { table: 'items', id: i.id, patch: { done: true } }) }
      for (const p of l.posts) await api('POST', { table: 'posts', row: p })
      try { localStorage.removeItem(LS) } catch {}
      setHasLocal(false); notify('Data browser dipindah ke database.'); await load()
    } catch (e) { notify(e.message) }
  }, [api, load, notify])

  const select = useCallback((kind, id = null, init = {}) => setSel({ kind, id, init, n: Date.now() }), [])
  const clearSel = useCallback(() => setSel(null), [])

  const value = useMemo(() => ({ data, mode, problem, hasLocal, create, update, remove, saveList, importLocal, select, clearSel, sel, notify, toast }),
    [data, mode, problem, hasLocal, create, update, remove, saveList, importLocal, select, clearSel, sel, notify, toast])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
