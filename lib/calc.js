import { ymd, parse, today } from './dates'

export const pct = (d, t) => (t ? Math.round((d / t) * 100) : 0)

// progres satu list = item selesai / total item (list kosong: ikut status done)
export function listStat(list, items) {
  const its = items.filter((i) => i.list_id === list.id)
  const total = its.length, done = its.filter((i) => i.done).length
  const complete = total ? done === total : !!list.done
  return { its, total, done, pct: total ? pct(done, total) : list.done ? 100 : 0, complete }
}
export function listDoneAt(list, items) {
  const ts = items.filter((i) => i.list_id === list.id && i.done_at).map((i) => +new Date(i.done_at))
  if (ts.length) return new Date(Math.max(...ts))
  return list.done_at ? new Date(list.done_at) : null
}
export function sectionStat(sec, lists, items) {
  const ls = lists.filter((l) => l.section_id === (sec ? sec.id : null))
  let total = 0, done = 0, open = 0, complete = 0
  for (const l of ls) {
    const s = listStat(l, items)
    total += s.total || 1; done += s.total ? s.done : s.complete ? 1 : 0
    s.complete ? complete++ : open++
  }
  return { lists: ls.length, open, complete, total, done, pct: pct(done, total) }
}
// progres satu hari: item dari list yang jatuh tempo hari itu, + aktivitas centang hari itu
export function dayStat(k, lists, items) {
  const due = lists.filter((l) => l.due === k)
  let total = 0, done = 0
  for (const l of due) { const s = listStat(l, items); total += s.total || 1; done += s.total ? s.done : s.complete ? 1 : 0 }
  const acts = items.filter((i) => i.done && i.done_at && ymd(new Date(i.done_at)) === k).length
  return { due, total, done, pct: pct(done, total), acts }
}
export function activity(items, n = 14) {
  const days = Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); return { k: ymd(d), d, n: 0 } })
  const map = Object.fromEntries(days.map((x) => [x.k, x]))
  const set = new Set()
  for (const i of items) if (i.done && i.done_at) { const k = ymd(new Date(i.done_at)); set.add(k); if (map[k]) map[k].n++ }
  let streak = 0, cur = new Date(); if (!set.has(ymd(cur))) cur.setDate(cur.getDate() - 1)
  while (set.has(ymd(cur))) { streak++; cur.setDate(cur.getDate() - 1) }
  return { days, streak, max: Math.max(3, ...days.map((d) => d.n)), total: days.reduce((s, d) => s + d.n, 0) }
}
export const isLate = (l, s) => !!l.due && l.due < today() && !s.complete
export const daysLeft = (due) => (due ? Math.round((parse(due) - parse(today())) / 864e5) : null)
export const dueText = (n) => (n == null ? '' : n < 0 ? `Telat ${-n} hari` : n === 0 ? 'Hari ini' : n === 1 ? 'Besok' : `${n} hari lagi`)
export function pickFrog(lists, items) {
  const open = lists.filter((l) => !listStat(l, items).complete)
  return open.find((l) => l.frog) || [...open].sort((a, b) => a.priority - b.priority || (a.due || '9').localeCompare(b.due || '9'))[0]
}
