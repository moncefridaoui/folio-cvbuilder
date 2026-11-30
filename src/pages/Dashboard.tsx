import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useCVStore } from '../store/cvStore'
import { MARKET_LIST, MARKETS } from '../domain/markets'
import type { Market } from '../domain/schema'
import { TEMPLATES, getTemplate } from '../templates/registry'
import TemplateView from '../templates/TemplateView'
export default function Dashboard() {
  const { cvs, create, duplicate, remove } = useCVStore()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(params.get('new') === '1')
  const [title, setTitle] = useState(''), [market, setMarket] = useState<Market>('FR'), [sample, setSample] = useState(true), [tplId, setTplId] = useState(params.get('template') ?? 'ats-classic')
  const close = () => { setOpen(false); if (params.has('new') || params.has('template')) setParams({}) }
  const submit = (e: React.FormEvent) => { e.preventDefault(); const id = create(title, market, sample, tplId); setTitle(''); close(); navigate('/editor/' + id) }
  return (<div className="wrap">
    <div className="between"><h1>My CVs</h1><button className="btn primary" onClick={() => setOpen(true)}>New CV</button></div>
    {cvs.length === 0 ? <div className="empty"><h2>No CVs yet</h2><p>Create your first CV and pick the country you are applying in.</p><button className="btn primary" onClick={() => setOpen(true)}>New CV</button></div> :
    <ul className="grid">{cvs.map(cv => <li key={cv.meta.id} className="card">
      <div className="thumb"><TemplateView cv={cv} tpl={getTemplate(cv.style.templateId)} /></div>
      <h3>{cv.meta.title}</h3>
      <p className="muted">{MARKETS[cv.meta.market].flag} {MARKETS[cv.meta.market].name} · {getTemplate(cv.style.templateId).name} · {cv.meta.pageSize === 'A4' ? 'A4' : 'US Letter'} · Edited {new Date(cv.meta.updatedAt).toLocaleDateString()}</p>
      <div className="row"><Link className="btn sm primary" to={`/editor/${cv.meta.id}`}>Edit</Link><Link className="btn sm" to={`/export/${cv.meta.id}`}>Export</Link><Link className="btn sm" to={`/export/${cv.meta.id}`}>Export</Link><button className="btn sm" onClick={() => duplicate(cv.meta.id)}>Duplicate</button>
        <button className="btn sm danger" onClick={() => { if (confirm(`Delete “${cv.meta.title}”? This cannot be undone.`)) remove(cv.meta.id) }}>Delete</button></div>
    </li>)}</ul>}
    {open && <div className="overlay" onClick={close}><form className="modal" role="dialog" aria-modal="true" aria-labelledby="nt" onClick={e => e.stopPropagation()} onSubmit={submit}>
      <h2 id="nt">New CV</h2>
      <label>Name<input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Marketing – Paris" /></label>
      <fieldset><legend>Country</legend><div className="chips">{MARKET_LIST.map(x => <label key={x.code} className={'chip' + (x.code === market ? ' on' : '')}><input type="radio" name="m" checked={x.code === market} onChange={() => setMarket(x.code)} />{x.flag} {x.name}</label>)}</div>
        <p className="note">{MARKETS[market].note}</p></fieldset>
      <label>Template<select value={tplId} onChange={e => setTplId(e.target.value)}>{TEMPLATES.map(t => <option key={t.id} value={t.id}>{t.name} – {t.category}</option>)}</select></label>
      <p className="note"><Link to="/templates">Browse the gallery</Link> to preview templates.</p>
      <label className="check"><input type="checkbox" checked={sample} onChange={e => setSample(e.target.checked)} />Start with sample content</label>
      <div className="row end"><button type="button" className="btn" onClick={() => close()}>Cancel</button><button className="btn primary">Create CV</button></div>
    </form></div>}
  </div>)
}