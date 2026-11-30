import type { CV, Section } from './schema'
import { MARKETS, MARKET_LIST, PERSONAL_LABEL, type PersonalKey } from './markets'
export interface Issue { id: string; level: 'warn' | 'info' | 'ok'; text: string; fix?: { label: string; apply: (c: CV) => void } }
const GENERIC = ['Profile', 'Experience', 'Education', 'Skills', 'Languages', 'Projects', 'Certifications', 'Volunteering', 'Interests']
const KNOWN = new Set([...GENERIC, ...MARKET_LIST.flatMap(m => Object.values(m.titles))])
const sorted = (list: Section[], order: string[]) => { const r = (s: Section) => { const i = order.indexOf(s.type); return i < 0 ? 99 : i }; return [...list].sort((a, b) => r(a) - r(b)) }
/** Reorders sections and renames default headings to the market convention. Never deletes content or custom titles. */
export function applyStructure(c: CV) {
  const mk = MARKETS[c.meta.market]
  c.sections.forEach(s => { const t = mk.titles[s.type]; if (t && KNOWN.has(s.title)) s.title = t })
  c.sections = sorted(c.sections, mk.order)
}
const isStructured = (cv: CV) => { const mk = MARKETS[cv.meta.market]
  return sorted(cv.sections, mk.order).every((s, i) => s.id === cv.sections[i].id) && cv.sections.every(s => { const t = mk.titles[s.type]; return !t || s.title === t || !KNOWN.has(s.title) }) }
export function checkMarket(cv: CV, pages: number): Issue[] {
  const mk = MARKETS[cv.meta.market], p = cv.profile, out: Issue[] = [], tag = `${mk.name} ${mk.term}s`
  if (pages > mk.maxPages) out.push({ id: 'len', level: 'warn', text: `Your ${mk.term} is ${pages} pages. ${tag} should not exceed ${mk.maxPages}. Shorten entries or reduce text size and spacing in Design.` })
  else if (pages > mk.idealPages) out.push({ id: 'len', level: 'info', text: `Your ${mk.term} is ${pages} pages. ${mk.idealPages === 1 ? 'One page is preferred unless you have about 10+ years of experience.' : ''} Recommended: ${mk.pages}.` })
  if (p.photo && mk.photo === 'discouraged') out.push({ id: 'photo', level: 'warn', text: `${tag} should not include a photo.`, fix: { label: 'Remove photo', apply: c => { delete c.profile.photo; delete c.profile.photoSrc; delete c.profile.photoCrop } } })
  else if (!p.photo && mk.photo === 'common') out.push({ id: 'photo', level: 'info', text: `A photo is commonly included on ${tag}. Add one in the Content tab if you want.` })
  ;(Object.keys(PERSONAL_LABEL) as PersonalKey[]).forEach(k => { if (p[k] && mk.personal[k] === 'avoid')
    out.push({ id: 'p-' + k, level: 'warn', text: `${PERSONAL_LABEL[k]} is not expected on ${tag}.`, fix: { label: `Remove ${PERSONAL_LABEL[k].toLowerCase()}`, apply: c => { delete c.profile[k] } } }) })
  if (!p.fullName.trim()) out.push({ id: 'name', level: 'warn', text: 'Add your full name.' })
  if (!p.email.trim()) out.push({ id: 'email', level: 'warn', text: 'Add an email address so recruiters can reach you.' })
  if (!p.phone.trim()) out.push({ id: 'phone', level: 'info', text: 'Add a phone number.' })
  mk.expect.forEach(t => { if (!cv.sections.some(s => s.type === t && s.visible && s.items.length)) out.push({ id: 'sec-' + t, level: 'info', text: `${tag} usually include a ${mk.titles[t] ?? t} section.`,
    fix: { label: `Add ${mk.titles[t] ?? t}`, apply: c => { const ex = c.sections.find(s => s.type === t); if (ex) ex.visible = true; else c.sections.push({ id: crypto.randomUUID(), type: t, title: mk.titles[t] ?? t, visible: true, items: [] }) } } }) })
  if (!isStructured(cv)) out.push({ id: 'struct', level: 'info', text: `Section order or headings differ from the ${mk.name} convention.`, fix: { label: `Apply ${mk.name} structure`, apply: applyStructure } })
  if (!out.length) out.push({ id: 'ok', level: 'ok', text: `Looks consistent with ${tag} conventions.` })
  return out
}