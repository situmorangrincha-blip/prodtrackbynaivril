'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)
const newId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16)
const EMPTY = { tasks: [], posts: [] }
const LS = 'sb_local'

const readLocal = () => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(LS) || '{}') } } catch { return EMPTY } }

export function AppProvider({ children }) {
  const [data, setData] = useState(null)
  const [mode, setMode] = useState('loading') // loading | db | local
  const [problem, setProblem] = useState('')
  const [hasLocal, setHasLocal] = useState(false)
  const [toast, setToast] = useState('')
  const [form, setForm] = useState(null)
  const modeRef = useRef('loading')
  modeRef.current = mode

  const notify = useCallback((m) => { setToast(m); setTimeout(() => setToast(''), 3500) }, [])

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/data', { cache: 'no-store' })
      const d = await r.json().catch(() => ({}))
      if (r.ok) {
        setData({ ...EMPTY, ...d }); setMode('db'); setProblem('')
        const l = readLocal(); setHasLocal(l.tasks.length + l.posts.length > 0)
        return
      }
      setProblem(d.nodb ? '' : d.error || 'Database bermasalah.')
    } catch { setProblem('Tidak bisa menghubungi server.') }
    setData(readLocal()); setMode('local')
  }, [])
  useEffect(() => { load() }, [load])

  // mode lokal: simpan ke browser
  useEffect(() => {
    if (mode === 'local' && data) { try { localStorage.setItem(LS, JSON.stringify(data)) } catch {} }
  }, [mode, data])

  const api = useCallback(async (method, body, qs = '') => {
    const r = await fetch('/api/data' + qs, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(d.error || 'Gagal menyimpan.')
    return d
  }, [])

  const create = useCallback(async (table, row) => {
    const id = row.id || newId()
    const tmp = { created_at: new Date().toISOString(), done: false, ...row, id }
    setData((d) => {
      const base = table === 'tasks' && row.frog ? d.tasks.map((x) => ({ ...x, frog: false })) : d[table]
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
        if (x.id !== id) return table === 'tasks' && patch.frog === true ? { ...x, frog: false } : x
        const n = { ...x, ...patch }
        if (table === 'tasks' && 'done' in patch && patch.done !== x.done) {
          n.done_at = patch.done ? new Date().toISOString() : null
          if (patch.done && x.frog) { n.was_frog = true; n.frog = false }
        }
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
    setData((d) => ({ ...d, [table]: d[table].filter((x) => x.id !== id) }))
    if (modeRef.current !== 'db') return
    try { await api('DELETE', null, `?table=${table}&id=${id}`) } catch (e) { notify(e.message); load() }
  }, [api, notify, load])

  // database tersambung belakangan: kirim data browser ke database
  const importLocal = useCallback(async () => {
    const l = readLocal()
    try {
      for (const t of l.tasks) {
        await api('POST', { table: 'tasks', row: { id: t.id, title: t.title, priority: t.priority, due: t.due || '', note: t.note || '', frog: !!t.frog } })
        if (t.done) await api('PATCH', { table: 'tasks', id: t.id, patch: { done: true } })
      }
      for (const p of l.posts) await api('POST', { table: 'posts', row: { id: p.id, title: p.title, body: p.body, kind: p.kind } })
      try { localStorage.removeItem(LS) } catch {}
      setHasLocal(false); notify('Data browser dipindah ke database.'); await load()
    } catch (e) { notify(e.message) }
  }, [api, load, notify])

  const openForm = useCallback((kind, initial = {}) => setForm({ kind, initial }), [])
  const closeForm = useCallback(() => setForm(null), [])

  const value = useMemo(() => ({ data, mode, problem, hasLocal, create, update, remove, importLocal, openForm, closeForm, form, notify, toast }),
    [data, mode, problem, hasLocal, create, update, remove, importLocal, openForm, closeForm, form, notify, toast])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
