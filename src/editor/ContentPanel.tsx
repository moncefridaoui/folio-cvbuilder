import type { CV, Market } from '../domain/schema'
import { MARKET_LIST, MARKETS } from '../domain/markets'
import { FIELDS } from './sectionSchema'
import PhotoField from './PhotoField'
export type Edit = (fn: (c: CV) => void) => void
const Inp = ({ label, value, onChange, area }: { label: string; value: string; onChange: (v: string) => void; area?: boolean }) =>
  <label className="f">{label}{area ? <textarea rows={3} value={value} onChange={e => onChange(e.target.value)} /> : <input value={value} onChange={e => onChange(e.target.value)} />}</label>
export default function ContentPanel({ cv, edit }: { cv: CV; edit: Edit }) {
  const p = cv.profile, m = MARKETS[cv.meta.market]
  const pf = (k: 'fullName' | 'headline' | 'email' | 'phone' | 'location', l: string) => <Inp key={k} label={l} value={p[k]} onChange={v => edit(c => { c.profile[k] = v })} />
  return (<div>
    <label className="f">Country<select value={cv.meta.market} onChange={e => edit(c => { const mk = MARKETS[e.target.value as Market]; c.meta.market = mk.code; c.meta.pageSize = mk.pageSize })}>
      {MARKET_LIST.map(x => <option key={x.code} value={x.code}>{x.flag} {x.name}</option>)}</select></label>
    <p className="note">{m.note} Recommended length: {m.pages}.</p>
    <h3>Personal details</h3>
    <PhotoField cv={cv} edit={edit} />
    {pf('fullName', 'Full name')}{pf('headline', 'Headline')}{pf('email', 'Email')}{pf('phone', 'Phone')}{pf('location', 'Location')}
    <Inp label="Links (one per line)" area value={p.links.join('\n')} onChange={v => edit(c => { c.profile.links = v.split('\n') })} />
    {cv.sections.map((s, si) => <details key={s.id} className="sec" open={si === 0}><summary>{s.title}{!s.visible && ' (hidden)'}</summary>
      {s.items.map((it, ii) => <div className="entry" key={ii}>
        {FIELDS[s.type].map(f => {
          const raw = it[f.key], val = f.kind === 'lines' ? ((raw as string[] | undefined) ?? []).join('\n') : String(raw ?? '')
          return <Inp key={f.key} label={f.label} area={!!f.kind} value={val} onChange={v => edit(c => { c.sections[si].items[ii][f.key] = f.kind === 'lines' ? v.split('\n') : v })} />
        })}
        <button className="btn sm danger" onClick={() => edit(c => { c.sections[si].items.splice(ii, 1) })}>Remove entry</button></div>)}
      <button className="btn sm" onClick={() => edit(c => { c.sections[si].items.push({}) })}>Add entry</button></details>)}
  </div>)
}