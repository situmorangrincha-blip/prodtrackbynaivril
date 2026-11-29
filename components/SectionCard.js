'use client'
import { useApp } from '@/lib/store'
import PixelArt from './PixelArt'
import { Bar, CountUp } from './ui'
import { sectionStat } from '@/lib/calc'

export default function SectionCard({ s, idx = 0, active, onOpen }) {
  const { data, select } = useApp()
  const st = sectionStat(s, data.lists, data.items)
  return (
    <div className={`card acard secard ${active ? 'on' : ''}`} style={{ '--c': s.color, '--i': idx }}>
      <button className="cardhit" onClick={onOpen} aria-label={`Buka ${s.name}`}>
        <div className="cover"><PixelArt seed={s.id} color={s.color} /></div>
        <div className="cbody">
          <h3><span aria-hidden="true">{s.icon}</span> {s.name}</h3>
          <div className="prog"><Bar v={st.pct} color={s.color} /><span className="prog-n"><b><CountUp to={st.pct} suffix="%" /></b></span></div>
          <p className="stat"><i className="b1" />List aktif <b>{st.open}</b></p>
          <p className="stat"><i className="b2" />List selesai <b>{st.complete}</b></p>
          <p className="stat"><i className="b3" />Item selesai <b>{st.done}/{st.total}</b></p>
        </div>
      </button>
      <button className="icon-btn sm edit-fab" onClick={() => select('section', s.id)} aria-label={`Ubah ${s.name}`}>✎</button>
    </div>
  )
}
