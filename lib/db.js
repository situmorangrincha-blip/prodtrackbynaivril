import postgres from 'postgres'
import { SCHEMA } from './schema'

const URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL_NON_POOLING

async function connect() {
  if (globalThis.__client) return globalThis.__client
  if (URL) {
    const sql = postgres(URL, { ssl: /localhost|127\.0\.0\.1/.test(URL) ? false : 'require', max: 1, prepare: false, idle_timeout: 20, connect_timeout: 15 })
    globalThis.__client = { q: async (t, p = []) => [...(await sql.unsafe(t, p))], exec: (t) => sql.unsafe(t) }
  } else {
    if (process.env.NODE_ENV === 'production') { const e = new Error('DATABASE_URL belum diisi'); e.code = 'NODB'; throw e }
    // dev lokal tanpa Postgres: PGlite tersimpan di folder .data
    const { PGlite } = await import(/* webpackIgnore: true */ '@electric-sql/pglite')
    const { mkdirSync } = await import(/* webpackIgnore: true */ 'node:fs')
    mkdirSync('./.data', { recursive: true })
    const pg = new PGlite('./.data/pg')
    await pg.waitReady
    globalThis.__client = { q: async (t, p = []) => (await pg.query(t, p)).rows, exec: (t) => pg.exec(t) }
  }
  return globalThis.__client
}

export async function db() {
  const c = await connect()
  if (!globalThis.__ready) globalThis.__ready = (async () => { for (const s of SCHEMA) await c.exec(s) })().catch((e) => { globalThis.__ready = null; throw e })
  await globalThis.__ready
  return c
}
