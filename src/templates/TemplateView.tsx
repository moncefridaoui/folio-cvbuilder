import type { CV, Section } from '../domain/schema'
import { MARKETS } from '../domain/markets'
import type { Template } from './registry'
type It = Record<string, string | string[] | undefined>
export default function TemplateView({ cv, tpl, flow }: { cv: CV; tpl: Template; flow?: boolean }) {
  const { profile: p, style: st } = cv, side = tpl.layout.startsWith('sidebar')
  const photo = tpl.photo && (MARKETS[cv.meta.market].photo !== 'discouraged' || !!p.photo)
  let secs = cv.sections.filter(s => s.visible)
  if (tpl.eduFirst) secs = [...secs.filter(s => s.type === 'education'), ...secs.filter(s => s.type !== 'education')]
  const tagged = (t: string) => t === 'skills' || t === 'languages' || t === 'interests'
  const inSide = (s: Section) => side && (s.type === 'skills' || s.type === 'languages')
  const dates = (i: It) => [i.start, i.end].filter(Boolean).join(' – ')
  const items = (s: Section) => (s.items as It[]).map((i, k) => {
    if (s.type === 'summary') return i.text ? <p key={k}>{i.text}</p> : null
    if (tagged(s.type)) return !i.name ? null : tpl.bars && s.type !== 'interests'
      ? <div key={k} className="tv-bar"><span>{i.name}{i.level ? ` · ${i.level}` : ''}</span><i style={{ width: s.type === 'languages' ? '85%' : `${Math.max(40, 90 - k * 12)}%` }} /></div>
      : <span key={k} className="tv-tag">{i.name}{i.level ? ` (${i.level})` : ''}</span>
    const title = i.role ?? i.degree ?? i.name, bl = ((i.bullets as string[] | undefined) ?? []).filter(Boolean)
    if (!title && !i.org && !i.text && !bl.length) return null
    return <div key={k} className="tv-item"><div className="tv-row"><strong>{title}</strong><em>{dates(i)}</em></div>
      {i.org && <div className="tv-org">{i.org}</div>}{i.text && <p>{i.text}</p>}{bl.length ? <ul>{bl.map((b, j) => <li key={j}>{b}</li>)}</ul> : null}</div>
  })
  const sec = (s: Section) => <section key={s.id} className="tv-sec"><h2>{s.title}</h2><div className="tv-body">{items(s)}</div></section>
  const contact = [p.email, p.phone, p.location, p.birthDate, p.nationality, p.drivingLicense, p.maritalStatus, ...p.links].filter(Boolean)
  const name = <div className="tv-name"><h1>{p.fullName || 'Your name'}</h1><div className="tv-role">{p.headline}</div></div>
  const ph = photo && (p.photo ? <img className="tv-photo" src={p.photo} alt="" /> : <div className="tv-photo" aria-hidden />)
  const cls = `tv l-${tpl.layout} h-${tpl.heading} d-${tpl.density}${tpl.center ? ' ctr' : ''}`
  const font = st.fontFamily?.includes(',') ? st.fontFamily : tpl.font
  return (<div className={'tv-wrap' + (flow ? ' flow' : '')} style={{ aspectRatio: cv.meta.pageSize === 'A4' ? '210/297' : '8.5/11' }}>
    <div className={cls} style={{ ['--a' as string]: st.accent || tpl.accent, ['--fs' as string]: st.fontScale ?? 1, ['--sp' as string]: st.spacing ?? 1, fontFamily: font }}><div className="tv-in">
      {side ? <div className="tv-cols">
        <aside>{ph}<div className="tv-contact">{contact.map((c, i) => <div key={i}>{c}</div>)}</div>{secs.filter(inSide).map(sec)}</aside>
        <div className="tv-main">{name}{secs.filter(s => !inSide(s)).map(sec)}</div></div>
      : <><header className="tv-head">{ph}{name}</header>
        <div className="tv-contact line">{contact.join('  |  ')}</div>{secs.map(sec)}</>}
    </div></div></div>)
}