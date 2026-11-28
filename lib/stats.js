import { ymd, addDays } from './dates'

export function taskStats(tasks) {
  const done = tasks.filter((t) => t.done)
  const days = Array.from({ length: 14 }, (_, i) => { const d = addDays(new Date(), i - 13); return { k: ymd(d), n: 0, frogs: 0, d } })
  const set = new Set()
  for (const t of done) {
    if (!t.done_at) continue
    const k = ymd(new Date(t.done_at)); set.add(k)
    const x = days.find((y) => y.k === k)
    if (x) { x.n++; if (t.was_frog) x.frogs++ }
  }
  let streak = 0, cur = new Date(); if (!set.has(ymd(cur))) cur = addDays(cur, -1)
  while (set.has(ymd(cur))) { streak++; cur = addDays(cur, -1) }
  return { days, streak, today: days[13].n, week: days.slice(7).reduce((s, d) => s + d.n, 0), max: Math.max(3, ...days.map((d) => d.n)) }
}
export const pickFrog = (open) => open.find((t) => t.frog) || [...open].sort((a, b) => a.priority - b.priority || (a.due || '9').localeCompare(b.due || '9'))[0]
