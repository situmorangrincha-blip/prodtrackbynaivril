import { loadAll, insertRow, updateRow, deleteRow } from '@/lib/crud'
import { json } from '@/lib/http'
export const dynamic = 'force-dynamic'

// nodb = database belum tersambung; klien otomatis pakai penyimpanan lokal
const fail = (e) => json({ error: e.message || 'Gagal.', nodb: e.code === 'NODB' }, e.code === 'NODB' ? 503 : 500)

export async function GET() { try { return json(await loadAll()) } catch (e) { return fail(e) } }
export async function POST(req) {
  try { const { table, row } = await req.json(); return json({ row: await insertRow(table, row || {}) }) } catch (e) { return fail(e) }
}
export async function PATCH(req) {
  try { const { table, id, patch } = await req.json(); return json({ row: await updateRow(table, id, patch || {}) }) } catch (e) { return fail(e) }
}
export async function DELETE(req) {
  try { const u = new URL(req.url); await deleteRow(u.searchParams.get('table'), u.searchParams.get('id')); return json({ ok: true }) } catch (e) { return fail(e) }
}
