import type { CV } from '../domain/schema'
import { MARKETS, PERSONAL_LABEL, TOPICS, USE_LABEL, type PersonalKey } from '../domain/markets'
import { applyStructure, type Issue } from '../domain/marketChecks'
import type { Edit } from './ContentPanel'
export default function CountryPanel({ cv, edit, issues }: { cv: CV; edit: Edit; issues: Issue[] }) {
  const m = MARKETS[cv.meta.market]
  return (<div>
    <h3>{m.flag} {m.name} {m.term}</h3>
    <p className="note">Recommended length: {m.pages}. Page size: {m.pageSize === 'A4' ? 'A4' : 'US Letter'}. Change the country in the Content tab.</p>
    <h3>Checks</h3>
    {issues.map(i => <div key={i.id} className={'issue ' + i.level} role={i.level === 'warn' ? 'alert' : undefined}>{i.text}
      {i.fix && <div><button className="btn sm" onClick={() => edit(i.fix!.apply)}>{i.fix.label}</button></div>}</div>)}
    <h3>Recommended section order</h3>
    <ol className="order">{m.order.map(t => <li key={t}>{m.titles[t] ?? t}</li>)}</ol>
    <button className="btn sm" onClick={() => edit(applyStructure)}>Apply {m.name} structure</button>
    <p className="note">Reorders sections and renames default headings. Your content and custom titles are kept.</p>
    <h3>Personal details</h3>
    <ul className="plist">{(Object.keys(PERSONAL_LABEL) as PersonalKey[]).map(k => <li key={k}>{PERSONAL_LABEL[k]} <span className={'use use-' + m.personal[k]}>{USE_LABEL[m.personal[k]]}</span></li>)}</ul>
    <h3>Conventions</h3>
    <dl className="guide">{TOPICS.map(t => <div key={t}><dt>{t}</dt><dd>{m.guide[t]}</dd></div>)}</dl>
  </div>)
}