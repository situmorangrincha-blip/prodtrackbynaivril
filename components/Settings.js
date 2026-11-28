'use client'
import { useState } from 'react'
import Overlay from './Overlay'
import { ACCENTS, FONTS, SIZES, DEFAULTS } from '@/lib/theme'

export default function Settings({ theme, onChange, onClose }) {
  const [hex, setHex] = useState(theme.accent)
  const pick = (patch) => onChange({ ...theme, ...patch })
  return (
    <Overlay side narrow onClose={onClose}>
      <div className="settings">
        <h2>Pengaturan tampilan</h2>

        <div className="set-blk">
          <p className="k">Mode</p>
          <div className="seg wide">
            {[['dark', '🌙 Gelap'], ['light', '☀️ Terang'], ['auto', 'Otomatis']].map(([k, n]) => (
              <button key={k} className={theme.mode === k ? 'on' : ''} onClick={() => pick({ mode: k })}>{n}</button>
            ))}
          </div>
        </div>

        <div className="set-blk">
          <p className="k">Warna tema</p>
          <div className="swatches">
            {ACCENTS.map(([n, c]) => (
              <button key={c} className={`sw ${theme.accent.toLowerCase() === c.toLowerCase() ? 'on' : ''}`} style={{ '--c': c }} title={n} aria-label={n} onClick={() => { setHex(c); pick({ accent: c }) }} />
            ))}
            <label className="sw custom" title="Warna sendiri">
              <input type="color" value={hex} onChange={(e) => { setHex(e.target.value); pick({ accent: e.target.value }) }} />
              <span>+</span>
            </label>
          </div>
        </div>

        <div className="set-blk">
          <p className="k">Jenis huruf</p>
          <div className="fontlist">
            {Object.entries(FONTS).map(([k, f]) => (
              <button key={k} className={theme.font === k ? 'on' : ''} style={{ fontFamily: f.stack }} onClick={() => pick({ font: k })}>
                <b>{f.name}</b><span>Rencana hari ini 0123</span>
              </button>
            ))}
          </div>
        </div>

        <div className="set-blk">
          <p className="k">Ukuran huruf</p>
          <div className="seg wide">
            {SIZES.map(([n], i) => <button key={n} className={theme.size === i ? 'on' : ''} onClick={() => pick({ size: i })}>{n}</button>)}
          </div>
        </div>

        <div className="frow">
          <button className="btn ghost" onClick={() => { setHex(DEFAULTS.accent); onChange(DEFAULTS) }}>Kembalikan default</button>
        </div>
        <p className="muted sm">Pengaturan tersimpan di browser ini.</p>
      </div>
    </Overlay>
  )
}
