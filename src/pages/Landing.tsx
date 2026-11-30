import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MARKET_LIST, MARKETS } from '../domain/markets'
import type { Market } from '../domain/schema'
const ACCENTS = [['Ultramarine','#2f5bff'],['Forest','#1f7a5a'],['Plum','#7a2f6b'],['Graphite','#2b2f36']]
export default function Landing() {
  const [market, setMarket] = useState<Market>('FR'), [accent, setAccent] = useState(ACCENTS[0][1])
  const m = MARKETS[market]
  return (<div className="wrap">
    <section className="hero">
      <div className="hero-copy">
        <h1>A CV that follows the rules of the country you apply in</h1>
        <p>Folio adapts length, photo, personal details and section order to French, American, Moroccan, Canadian and British hiring norms, and checks that recruiter software can read the result.</p>
        <div className="row"><Link className="btn primary" to="/dashboard?new=1">Create my CV</Link><Link className="btn" to="/templates">Browse templates</Link></div>
        <div className="demo-controls">
          <p className="muted">Try it: pick a market and a colour.</p>
          <div className="chips">{MARKET_LIST.map(x => <button key={x.code} className={'chip' + (x.code === market ? ' on' : '')} aria-pressed={x.code === market} onClick={() => setMarket(x.code)}>{x.flag} {x.name}</button>)}</div>
          <div className="chips">{ACCENTS.map(([n, c]) => <button key={c} className={'swatch' + (c === accent ? ' on' : '')} style={{ background: c }} aria-label={n} aria-pressed={c === accent} onClick={() => setAccent(c)} />)}</div>
          <p className="note"><strong>{m.name} {m.term}:</strong> {m.note} Length: {m.pages}. Photo: {m.photo}.</p>
        </div>
      </div>
      <div className={'paper ' + (m.pageSize === 'A4' ? 'a4' : 'letter')} style={{ ['--a' as string]: accent }}>
        <div className="p-head">{m.photo !== 'discouraged' && <div className="p-photo" aria-hidden />}
          <div><div className="p-name">Amina Benali</div><div className="p-role">Product Designer</div><div className="p-contact">Lyon · amina.benali@example.com</div></div></div>
        <div className="p-h">{market === 'UK' || market === 'FR' ? 'Profile' : 'Summary'}</div><div className="p-line w90" /><div className="p-line w70" />
        <div className="p-h">Experience</div><div className="p-line w100" /><div className="p-line w80" /><div className="p-line w90" />
        <div className="p-h">Education</div><div className="p-line w70" />
        <div className="p-h">Skills</div><div className="p-line w50" />
        <div className="p-size">{m.pageSize === 'A4' ? 'A4' : 'US Letter'}</div>
      </div>
    </section>
  </div>)
}
