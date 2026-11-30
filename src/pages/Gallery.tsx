import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TEMPLATES, CATEGORIES, ATS_LABEL, type Template, type Category } from '../templates/registry'
import { MARKET_LIST, MARKETS } from '../domain/markets'
import { blankCV } from '../domain/sample'
import TemplateView from '../templates/TemplateView'
import type { Market } from '../domain/schema'
const useLink = (t: Template) => `/dashboard?new=1&template=${t.id}`
export default function Gallery() {
  const [cat, setCat] = useState<Category | 'All'>('All'), [market, setMarket] = useState<Market | 'All'>('All'), [atsOnly, setAts] = useState(false)
  const [prev, setPrev] = useState<Template | null>(null)
  const list = useMemo(() => TEMPLATES.filter(t => (cat === 'All' || t.category === cat) && (market === 'All' || t.markets.includes(market)) && (!atsOnly || t.ats === 'full')), [cat, market, atsOnly])
  const sample = (t: Template, m: Market = 'FR') => { const c = blankCV('Sample', m, true); c.style.templateId = t.id; c.style.accent = t.accent; c.style.fontFamily = t.font; return c }
  return (<div className="wrap">
    <h1>Templates</h1><p className="muted">{TEMPLATES.length} templates. Your content stays the same when you switch.</p>
    <div className="filters">
      <div className="chips">{(['All', ...CATEGORIES] as const).map(c => <button key={c} className={'chip' + (c === cat ? ' on' : '')} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</div>
      <div className="row"><label className="sel">Country <select value={market} onChange={e => setMarket(e.target.value as Market | 'All')}><option value="All">All countries</option>{MARKET_LIST.map(m => <option key={m.code} value={m.code}>{m.flag} {m.name}</option>)}</select></label>
        <label className="check"><input type="checkbox" checked={atsOnly} onChange={e => setAts(e.target.checked)} />ATS-friendly only</label></div></div>
    {list.length === 0 ? <div className="empty"><h2>No templates match</h2><p>Remove a filter to see more.</p><button className="btn" onClick={() => { setCat('All'); setMarket('All'); setAts(false) }}>Clear filters</button></div> :
    <ul className="grid tpl-grid">{list.map(t => <li key={t.id} className="card">
      <button className="tpl-thumb" onClick={() => setPrev(t)} aria-label={`Preview ${t.name}`}><TemplateView cv={sample(t)} tpl={t} /></button>
      <h3>{t.name}</h3><p className="muted">{t.description}</p>
      <div className="badges"><span className={'badge ats-' + t.ats}>{ATS_LABEL[t.ats]}</span><span className="badge">{t.pages}</span><span className="badge">{t.markets.map(m => MARKETS[m].flag).join(' ')}</span></div>
      <div className="row"><button className="btn sm" onClick={() => setPrev(t)}>Preview</button><Link className="btn sm primary" to={useLink(t)}>Use template</Link></div>
    </li>)}</ul>}
    {prev && <div className="overlay" onClick={() => setPrev(null)}><div className="modal wide" role="dialog" aria-modal="true" aria-label={prev.name + ' preview'} onClick={e => e.stopPropagation()}>
      <div className="between"><h2>{prev.name}</h2><button className="btn sm" onClick={() => setPrev(null)}>Close</button></div>
      <div className="prev-grid"><div><TemplateView cv={sample(prev)} tpl={prev} /></div>
        <div><p>{prev.description}</p><p className="muted">{prev.category} · {prev.pages} · {ATS_LABEL[prev.ats]}</p>
          <p className="muted">Best for: {prev.markets.map(m => MARKETS[m].name).join(', ')}</p>
          {prev.photo && <p className="muted">Photo shown only for countries where it is common or optional.</p>}
          <Link className="btn primary" to={useLink(prev)}>Use template</Link></div></div></div></div>}
  </div>)
}
