'use client'
import { useCallback, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { AppProvider, useApp } from '@/lib/store'
import { TransitionProvider, TLink } from './Transition'
import Background from './Background'
import Banner from './Banner'
import Settings from './Settings'
import Editor from './Editor'
import DailyReport from './DailyReport'
import { Panel } from './ui'
import { SITE_TITLE, TAGLINE, QUOTE, OWNER_NAME } from '@/lib/config'
import { DEFAULTS, applyTheme, readTheme, saveTheme } from '@/lib/theme'

const NAV = [
  ['🗂️', 'Organize', [['Beranda', '/'], ['To-do Lists', '/tasks'], ['Kalender', '/tasks?v=kalender'], ['Grafik', '/tasks?v=grafik']]],
  ['💡', 'Knowledge', [['Semua tulisan', '/writing'], ['Opini', '/writing?k=opini'], ['Fiksi', '/writing?k=fiksi']]],
]

function Logo() {
  return (
    <svg viewBox="0 0 48 48" className="logo" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M24 10v28M14 17c0 4 4 4 4 8s-4 4-4 8M34 17c0 4-4 4-4 8s4 4 4 8M18 15h12M18 33h12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="24" r="3" fill="var(--accent)" />
    </svg>
  )
}

function Frame({ children }) {
  const { data, mode, problem, hasLocal, importLocal, select, sel, toast } = useApp()
  const pathname = usePathname()
  const [theme, setTheme] = useState(DEFAULTS)
  const [showSet, setShowSet] = useState(false)
  const [nav, setNav] = useState(false)

  useEffect(() => { const t = readTheme(); setTheme(t); applyTheme(t) }, [])
  useEffect(() => { setNav(false) }, [pathname])
  useEffect(() => { if (sel) { setNav(true); window.scrollTo({ top: 0, behavior: 'smooth' }) } }, [sel])
  const changeTheme = useCallback((t) => { setTheme(t); applyTheme(t); saveTheme(t) }, [])
  const link = (name, href) => (
    <TLink key={name + href} href={href} color="var(--accent)" label={name} className={`nav-a ${pathname === href.split('?')[0] && !href.includes('?') ? 'on' : ''}`}>{name}</TLink>
  )

  return (
    <>
      <Background />
      <header className="hero"><Banner /></header>
      <div className="wrap">
        <div className="titlebar">
          <TLink href="/" color="var(--accent)" label={SITE_TITLE} className="brand"><Logo /></TLink>
          <div className="tt">
            <h1>{SITE_TITLE} <small>({OWNER_NAME})</small></h1>
            <p className="tag">{TAGLINE}</p>
          </div>
          <blockquote className="quote">“{QUOTE}”</blockquote>
          <div className="tb-act">
            <button className="icon-btn menu-btn" onClick={() => setNav(!nav)} aria-label="Menu" aria-expanded={nav}>☰</button>
            <button className="icon-btn" onClick={() => setShowSet(true)} aria-label="Pengaturan tampilan">⚙</button>
          </div>
        </div>
        {mode === 'local' && <p className="notice">💾 Mode browser: data tersimpan di perangkat ini saja{problem ? ` (${problem})` : ''}. Sambungkan database kalau mau sinkron antar perangkat.</p>}
        {mode === 'db' && hasLocal && <p className="notice">Ada data lama di browser ini. <button className="btn solid sm" onClick={importLocal}>Pindahkan ke database</button></p>}

        <div className="layout">
          <aside className={`side ${nav ? 'open' : ''}`}>
            {data && sel && <Editor />}
            <Panel icon="➕" title="Quick-Add" collapsible={false} className="navp">
              <nav>
                <button className="nav-a" onClick={() => select('list')}>＋ To-do list baru</button>
                <button className="nav-a" onClick={() => select('section')}>＋ Section baru</button>
                <button className="nav-a" onClick={() => select('post', null, { kind: 'opini' })}>＋ Tulis opini</button>
                <button className="nav-a" onClick={() => select('post', null, { kind: 'fiksi' })}>＋ Tulis fiksi</button>
              </nav>
            </Panel>
            {data && <DailyReport />}
            {NAV.map(([ic, title, items]) => (
              <Panel key={title} icon={ic} title={title} collapsible={false} className="navp">
                <nav>{items.map(([name, to]) => link(name, to))}</nav>
              </Panel>
            ))}
          </aside>
          <main>{children}</main>
        </div>
        <footer className="foot">{SITE_TITLE} · {OWNER_NAME}</footer>
      </div>

      {showSet && <Settings theme={theme} onChange={changeTheme} onClose={() => setShowSet(false)} />}
      {toast && <div className="toast ok" role="status">{toast}</div>}
    </>
  )
}

export default function Shell({ children }) {
  return (
    <AppProvider>
      <TransitionProvider>
        <Frame>{children}</Frame>
      </TransitionProvider>
    </AppProvider>
  )
}
