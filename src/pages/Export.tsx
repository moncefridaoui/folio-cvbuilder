import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCVStore } from '../store/cvStore'
import type { PageSize } from '../domain/schema'
import { getTemplate } from '../templates/registry'
import TemplateView from '../templates/TemplateView'
import { saveBlob } from '../export/download'
import '../export/export.css'
type Fmt = 'pdf' | 'docx'
export default function Export() {
  const { id = '' } = useParams()
  const stored = useCVStore(s => s.cvs.find(c => c.meta.id === id))
  const [fmt, setFmt] = useState<Fmt>('pdf'), [size, setSize] = useState<PageSize | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const [pages, setPages] = useState(1), sheet = useRef<HTMLDivElement>(null)
  const A4 = (size ?? stored?.meta.pageSize) === 'A4'
  useEffect(() => {
    const el = sheet.current?.querySelector('.tv-wrap') as HTMLElement | null; if (!el) return
    const calc = () => setPages(Math.max(1, Math.ceil(el.offsetHeight / (el.offsetWidth * (A4 ? 297 / 210 : 11 / 8.5)) - 0.02)))
    calc(); const ro = new ResizeObserver(calc); ro.observe(el); return () => ro.disconnect()
  }, [stored, A4])
  if (!stored) return <div className="wrap"><h1>CV not found</h1><Link className="btn" to="/dashboard">Back to my CVs</Link></div>
  const cv = { ...stored, meta: { ...stored.meta, pageSize: size ?? stored.meta.pageSize } }
  const tpl = getTemplate(cv.style.templateId), sz = A4 ? 'A4' : 'letter'
  const name = (stored.meta.title || 'cv').replace(/[^\p{L}\p{N}\- ]+/gu, '').trim().replace(/\s+/g, '-') || 'cv'
  const simplified = tpl.layout !== 'single'
  // One page: zero page margins (the template's own padding is the margin), so browsers print no header/footer.
  // Several pages: real page margins so page 2+ get a top and bottom margin.
  const pageCss = pages > 1 ? `@page{size:${sz};margin:14mm 0}@page :first{margin:0 0 14mm 0}` : `@page{size:${sz};margin:0}`
  const go = async () => {
    setErr('')
    if (fmt === 'pdf') { const prev = document.title; document.title = name; window.print(); document.title = prev; return }
    setBusy(true)
    try { const { docxBlob } = await import('../export/buildDocx'); saveBlob(await docxBlob(cv), name + '.docx') }
    catch (e) { setErr('Could not create the Word file. ' + (e as Error).message) } finally { setBusy(false) }
  }
  const opt = (v: Fmt, title: string, text: string) => <label className={fmt === v ? 'on' : ''}><input type="radio" name="fmt" checked={fmt === v} onChange={() => setFmt(v)} /><strong>{title}</strong><span>{text}</span></label>
  return (<div className="wrap"><style>{pageCss}</style>
    <div className="exp">
      <aside className="exp-ui">
        <Link className="btn sm" to={`/editor/${stored.meta.id}`}>← Back to editor</Link>
        <h1>Export</h1><p className="muted">{stored.meta.title}</p>
        <div className="fmt" role="radiogroup" aria-label="Format">
          {opt('pdf', 'PDF', 'Exact appearance, selectable text. Uses your browser’s “Save as PDF”.')}
          {opt('docx', 'Word (.docx)', 'A real editable document with headings, bullets and tab-aligned dates.')}</div>
        <label className="f">Page size<select value={cv.meta.pageSize} onChange={e => setSize(e.target.value as PageSize)}><option value="A4">A4</option><option value="LETTER">US Letter</option></select></label>
        {fmt === 'pdf' && pages === 1 && <p className="note">In the print dialog choose <strong>Save as PDF</strong> and keep margins on <strong>Default</strong>. Chrome or Edge work best.</p>}
        {fmt === 'pdf' && pages > 1 && <p className="note">Your {stored.meta.market === 'US' || stored.meta.market === 'CA' ? 'resume' : 'CV'} runs over {pages} pages. In the print dialog choose <strong>Save as PDF</strong>, keep margins on <strong>Default</strong> and turn off <strong>Headers and footers</strong>, or the page address and number are printed at the bottom.</p>}
        {fmt === 'docx' && simplified && <p className="note">The {tpl.name} layout is simplified in Word: it becomes one column and photo bars and sidebars are dropped. Colours, fonts and content are kept.</p>}
        {fmt === 'docx' && !simplified && <p className="note">Word export keeps your colours, fonts, headings and bullet lists.</p>}
        {err && <p className="note" role="alert" style={{ color: 'var(--danger)' }}>{err}</p>}
        <button className="btn primary" onClick={go} disabled={busy}>{busy ? 'Preparing…' : fmt === 'pdf' ? 'Save as PDF' : 'Download Word file'}</button>
      </aside>
      <div ref={sheet} className={'exp-sheet' + (pages > 1 ? '' : ' single')} style={A4 ? undefined : { ['--pw' as string]: '8.5in', ['--ph' as string]: '11in' }}><TemplateView cv={cv} tpl={tpl} flow /></div>
    </div></div>)
}