import type { CV, PageSize } from '../domain/schema'
import { MARKETS } from '../domain/markets'
import { TEMPLATES, ATS_LABEL, getTemplate } from '../templates/registry'
import type { Edit } from './ContentPanel'
const FONTS: [string, string][] = [['Public Sans', "'Public Sans', Arial, sans-serif"], ['Arial', 'Arial, Helvetica, sans-serif'], ['Georgia', "Georgia, 'Times New Roman', serif"], ['Times New Roman', "'Times New Roman', Times, serif"], ['Verdana', 'Verdana, Geneva, sans-serif']]
export default function DesignPanel({ cv, edit }: { cv: CV; edit: Edit }) {
  const st = cv.style, t = getTemplate(st.templateId), known = FONTS.some(f => f[1] === st.fontFamily)
  return (<div>
    <label className="f">Template<select value={t.id} onChange={e => edit(c => { const n = getTemplate(e.target.value); c.style.templateId = n.id; c.style.accent = n.accent; c.style.fontFamily = n.font })}>
      {TEMPLATES.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
    <p className="note">{t.category} · {ATS_LABEL[t.ats]}. Your content is kept when you switch.{!t.markets.includes(cv.meta.market) && ` Not typical for ${MARKETS[cv.meta.market].name}.`}</p>
    <label className="f">Accent colour<span className="row"><input type="color" value={st.accent} onChange={e => edit(c => { c.style.accent = e.target.value })} />
      <button className="btn sm" onClick={() => edit(c => { c.style.accent = t.accent })}>Reset</button></span></label>
    <label className="f">Font<select value={known ? st.fontFamily : t.font} onChange={e => edit(c => { c.style.fontFamily = e.target.value })}>
      {FONTS.map(([n, v]) => <option key={n} value={v}>{n}</option>)}{!known && !FONTS.some(f => f[1] === t.font) && <option value={t.font}>Template default</option>}</select></label>
    <label className="f">Text size: {Math.round((st.fontScale ?? 1) * 100)}%<input type="range" min=".85" max="1.2" step=".01" value={st.fontScale ?? 1} onChange={e => edit(c => { c.style.fontScale = +e.target.value })} /></label>
    <label className="f">Spacing: {Math.round((st.spacing ?? 1) * 100)}%<input type="range" min=".6" max="1.6" step=".05" value={st.spacing ?? 1} onChange={e => edit(c => { c.style.spacing = +e.target.value })} /></label>
    <label className="f">Page size<select value={cv.meta.pageSize} onChange={e => edit(c => { c.meta.pageSize = e.target.value as PageSize })}><option value="A4">A4</option><option value="LETTER">US Letter</option></select></label>
  </div>)
}