import { db } from './db'
import { COLS, INT, BOOL } from './schema'

const uid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16)

function norm(col, v) {
  if (INT.has(col)) return v === '' || v == null ? null : Number(v)
  if (BOOL.has(col)) return !!v
  if (col === 'due' && v === '') return null
  if (typeof v === 'string') return v.slice(0, 50000)
  return v
}

export async function loadAll() {
  const c = await db()
  return {
    tasks: await c.q('select * from tasks order by created_at'),
    posts: await c.q('select * from posts order by created_at desc'),
  }
}

export async function insertRow(table, row) {
  if (!COLS[table]) throw new Error('Tabel tidak dikenal')
  const c = await db()
  const id = /^[A-Za-z0-9-]{6,40}$/.test(row.id || '') ? row.id : uid()
  const cols = COLS[table].filter((k) => k in row && k !== 'done')
  const sql = `insert into ${table}(id${cols.map((k) => ',' + k).join('')}) values($1${cols.map((_, i) => ',$' + (i + 2)).join('')}) returning *`
  const r = (await c.q(sql, [id, ...cols.map((k) => norm(k, row[k]))]))[0]
  if (table === 'tasks' && row.frog) await c.q('update tasks set frog=false where id<>$1', [id])
  return r
}

export async function updateRow(table, id, patch) {
  if (!COLS[table]) throw new Error('Tabel tidak dikenal')
  const c = await db()
  const keys = COLS[table].filter((k) => k in patch)
  const sets = [], vals = []
  const add = (k) => { vals.push(norm(k, patch[k])); sets.push(`${k}=$${vals.length + 1}`) }
  for (const k of keys) {
    if (table === 'tasks' && k === 'done') continue
    add(k)
  }
  if (table === 'tasks') {
    if ('done' in patch) {
      const cur = (await c.q('select frog,done from tasks where id=$1', [id]))[0]
      if (cur && !!patch.done !== cur.done) {
        vals.push(!!patch.done); sets.push(`done=$${vals.length + 1}`)
        sets.push(patch.done ? 'done_at=now()' : 'done_at=null')
        if (patch.done && cur.frog) sets.push('was_frog=true', 'frog=false')
      }
    }
    if (patch.frog === true) await c.q('update tasks set frog=false where id<>$1', [id])
  }
  if (!sets.length) return (await c.q(`select * from ${table} where id=$1`, [id]))[0]
  return (await c.q(`update ${table} set ${sets.join(',')} where id=$1 returning *`, [id, ...vals]))[0]
}

export async function deleteRow(table, id) {
  if (!COLS[table]) throw new Error('Tabel tidak dikenal')
  await (await db()).q(`delete from ${table} where id=$1`, [id])
}
