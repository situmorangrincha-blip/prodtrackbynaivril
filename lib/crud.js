import { db } from './db'
import { COLS, INT, BOOL, NULLABLE, HAS_DONE, ORDER } from './schema'

const uid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16)
const check = (t) => { if (!COLS[t]) throw new Error('Tabel tidak dikenal') }

function norm(col, v) {
  if (NULLABLE.has(col) && (v === '' || v == null)) return null
  if (INT.has(col)) return v === '' || v == null ? null : Number(v)
  if (BOOL.has(col)) return !!v
  if (typeof v === 'string') return v.slice(0, 50000)
  return v
}

export async function loadAll() {
  const c = await db()
  const out = {}
  for (const t of Object.keys(COLS)) out[t] = await c.q(`select * from ${t} order by ${ORDER[t]}`)
  return out
}

export async function insertRow(table, row) {
  check(table)
  const c = await db()
  const id = /^[A-Za-z0-9-]{6,40}$/.test(row.id || '') ? row.id : uid()
  const cols = COLS[table].filter((k) => k in row && k !== 'done')
  const sql = `insert into ${table}(id${cols.map((k) => ',' + k).join('')}) values($1${cols.map((_, i) => ',$' + (i + 2)).join('')}) returning *`
  const r = (await c.q(sql, [id, ...cols.map((k) => norm(k, row[k]))]))[0]
  if (table === 'lists' && row.frog) await c.q('update lists set frog=false where id<>$1', [id])
  return r
}

export async function updateRow(table, id, patch) {
  check(table)
  const c = await db()
  const sets = [], vals = []
  for (const k of COLS[table]) {
    if (!(k in patch) || (HAS_DONE.has(table) && k === 'done')) continue
    vals.push(norm(k, patch[k])); sets.push(`${k}=$${vals.length + 1}`)
  }
  if (HAS_DONE.has(table) && 'done' in patch) {
    const cur = (await c.q(`select done from ${table} where id=$1`, [id]))[0]
    if (cur && !!patch.done !== cur.done) {
      vals.push(!!patch.done); sets.push(`done=$${vals.length + 1}`)
      sets.push(patch.done ? 'done_at=now()' : 'done_at=null')
    }
  }
  if (table === 'lists' && patch.frog === true) await c.q('update lists set frog=false where id<>$1', [id])
  if (!sets.length) return (await c.q(`select * from ${table} where id=$1`, [id]))[0]
  return (await c.q(`update ${table} set ${sets.join(',')} where id=$1 returning *`, [id, ...vals]))[0]
}

export async function deleteRow(table, id) {
  check(table)
  await (await db()).q(`delete from ${table} where id=$1`, [id])
}
