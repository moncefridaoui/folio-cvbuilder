import { useEffect, useReducer, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCVStore } from '../store/cvStore'
import type { CV } from '../domain/schema'
import { MARKETS } from '../domain/markets'
import { getTemplate } from '../templates/registry'
import TemplateView from '../templates/TemplateView'
import ContentPanel from '../editor/ContentPanel'
import SectionsPanel from '../editor/SectionsPanel'
import DesignPanel from '../editor/DesignPanel'
import CountryPanel from '../editor/CountryPanel'
import { checkMarket } from '../domain/marketChecks'
import '../editor/editor.css'
const TABS = ['Content', 'Sections', 'Design', 'Country'] as const
export default function Editor() {
  const { id = '' } = useParams()
  const cv = useCVStore(s => s.cvs.find(c => c.meta.id === id)), update = useCVStore(s => s.update)
  const [tab, setTab] = useState<(typeof TABS)[number]>('Content'), [mobile, setMobile] = useState<'edit' | 'preview'>('edit')
  const past = useRef<CV[]>([]), future = useRef<CV[]>([]), last = useRef(0), cvRef = useRef(cv), [, tick] = useReducer(x => x + 1, 0)
  cvRef.current = cv
  const edit = (fn: (c: CV) => void) => {
    const now = Date.now(), cur = cvRef.current; if (!cur) return
    if (now - last.current > 700) { past.current.push(structuredClone(cur)); if (past.current.length > 100) past.current.shift() }
    last.current = now; future.current = []; update(id, c => { fn(c); return c }); tick()
  }
  const undo = () => { const p = past.current.pop(), cur = cvRef.current; if (!p || !cur) return; future.current.push(structuredClone(cur)); last.current = 0; update(id, () => p); tick() }
  const redo = () => { const n = future.current.pop(), cur = cvRef.current; if (!n || !cur) return; past.current.push(structuredClone(cur)); last.current = 0; update(id, () => n); tick() }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (!(e.ctrlKey || e.metaKey)) return; const key = e.key.toLowerCase()
      if (key === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo() } else if (key === 'y') { e.preventDefault(); redo() } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  const box = useRef<HTMLDivElement>(null), [pg, setPg] = useState({ n: 1, h: 0 })
  useEffect(() => {
    const el = box.current?.querySelector('.tv-wrap') as HTMLElement | null; if (!el || !cv) return
    const calc = () => { const h = el.offsetWidth * (cv.meta.pageSize === 'A4' ? 297 / 210 : 11 / 8.5); setPg({ n: Math.max(1, Math.ceil(el.offsetHeight / h - 0.02)), h }) }
    calc(); const ro = new ResizeObserver(calc); ro.observe(el); return () => ro.disconnect()
  }, [cv])
  if (!cv) return <div className="wrap"><h1>CV not found</h1><Link className="btn" to="/dashboard">Back to my CVs</Link></div>
  const issues = checkMarket(cv, pg.n), warns = issues.filter(i => i.level === 'warn').length
  return (<div className={'ed show-' + mobile}>
    <div className="ed-bar">
      <Link className="btn sm" to="/dashboard">← My CVs</Link>
      <input className="ed-title" aria-label="CV name" value={cv.meta.title} onChange={e => edit(c => { c.meta.title = e.target.value })} />
      <button className="btn sm" onClick={undo} disabled={!past.current.length}>Undo</button><button className="btn sm" onClick={redo} disabled={!future.current.length}>Redo</button>
      <span className="muted saved">Saved {new Date(cv.meta.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      <Link className="btn sm primary" to={`/export/${cv.meta.id}`}>Export</Link><div className="seg mobile-only"><button className={mobile === 'edit' ? 'on' : ''} onClick={() => setMobile('edit')}>Edit</button><button className={mobile === 'preview' ? 'on' : ''} onClick={() => setMobile('preview')}>Preview</button></div>
    </div>
    <div className="ed-body">
      <aside className="ed-side"><div className="seg" role="tablist">{TABS.map(t => <button key={t} role="tab" aria-selected={t === tab} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t}{t === 'Country' && warns > 0 && <span className="badge-n">{warns}</span>}</button>)}</div>
        {tab === 'Content' && <ContentPanel cv={cv} edit={edit} />}{tab === 'Sections' && <SectionsPanel cv={cv} edit={edit} />}{tab === 'Design' && <DesignPanel cv={cv} edit={edit} />}{tab === 'Country' && <CountryPanel cv={cv} edit={edit} issues={issues} />}</aside>
      <section className="ed-prev"><p className={'muted pgcount' + (pg.n > 2 ? ' warn' : '')}>{pg.n} {pg.n === 1 ? 'page' : 'pages'} · {cv.meta.pageSize === 'A4' ? 'A4' : 'US Letter'} · {MARKETS[cv.meta.market].name} recommends {MARKETS[cv.meta.market].pages}. Automatic page breaks in exports come in Phase 5.</p>
        <div className="page-shell" ref={box}><TemplateView cv={cv} tpl={getTemplate(cv.style.templateId)} flow />
          {Array.from({ length: pg.n - 1 }, (_, k) => <div key={k} className="pb" style={{ top: pg.h * (k + 1) }}><span>Page {k + 2}</span></div>)}</div></section>
    </div></div>)
}