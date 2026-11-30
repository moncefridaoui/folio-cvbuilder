import { AlignmentType, BorderStyle, Document, HeadingLevel, HorizontalPositionAlign, HorizontalPositionRelativeFrom, ImageRun, LevelFormat, Packer, Paragraph, Tab, TabStopType, TextRun, TextWrappingSide, TextWrappingType, VerticalPositionAlign, VerticalPositionRelativeFrom } from 'docx'
import type { CV, Section } from '../domain/schema'
import { getTemplate } from '../templates/registry'
type It = Record<string, string | string[] | undefined>
const hex = (c: string) => c.replace('#', '').toUpperCase()
const fontOf = (f = '') => /georgia/i.test(f) ? 'Georgia' : /times/i.test(f) ? 'Times New Roman' : /verdana/i.test(f) ? 'Verdana' : 'Arial'
const bytes = (url: string) => Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0))
const TAGGED = ['skills', 'languages', 'interests']
/** Builds a real, editable Word document (real headings, tab stops and bullet lists) from the CV data. */
export function buildDocx(cv: CV): Document {
  const { profile: p, style: st } = cv, tpl = getTemplate(st.templateId)
  const font = fontOf(st.fontFamily), accent = hex(st.accent || tpl.accent), base = Math.round(21 * (st.fontScale ?? 1)), sp = st.spacing ?? 1
  const [pw, ph] = cv.meta.pageSize === 'A4' ? [11906, 16838] : [12240, 15840], M = 1080, width = pw - 2 * M
  const align = tpl.center ? AlignmentType.CENTER : AlignmentType.LEFT
  const run = (text: string, o: { bold?: boolean; italics?: boolean; color?: string; size?: number } = {}) => new TextRun({ text, font, size: o.size ?? base, bold: o.bold, italics: o.italics, color: o.color })
  let secs = cv.sections.filter(s => s.visible)
  if (tpl.eduFirst) secs = [...secs.filter(s => s.type === 'education'), ...secs.filter(s => s.type !== 'education')]
  const rows = (s: Section): Paragraph[] => (s.items as It[]).flatMap(i => {
    if (s.type === 'summary') return i.text ? [new Paragraph({ spacing: { after: 60 }, children: [run(String(i.text))] })] : []
    const title = String(i.role ?? i.degree ?? i.name ?? ''), dates = [i.start, i.end].filter(Boolean).join(' – '), bl = ((i.bullets as string[] | undefined) ?? []).filter(Boolean), out: Paragraph[] = []
    if (title || dates) out.push(new Paragraph({ keepNext: true, tabStops: [{ type: TabStopType.RIGHT, position: width }], spacing: { before: Math.round(100 * sp) },
      children: [run(title, { bold: true }), ...(dates ? [new TextRun({ children: [new Tab(), dates], font, size: base, color: '555555' })] : [])] }))
    if (i.org) out.push(new Paragraph({ children: [run(String(i.org), { italics: true, color: '555555' })] }))
    if (i.text) out.push(new Paragraph({ children: [run(String(i.text))] }))
    bl.forEach(b => out.push(new Paragraph({ numbering: { reference: 'bul', level: 0 }, children: [run(b)] })))
    return out
  })
  const tags = (s: Section) => { const t = (s.items as It[]).filter(i => i.name).map(i => i.level ? `${i.name} (${i.level})` : String(i.name)); return t.length ? [new Paragraph({ children: [run(t.join(s.type === 'skills' ? ', ' : ' · '))] })] : [] }
  const heading = (t: string) => new Paragraph({ heading: HeadingLevel.HEADING_1, keepNext: true, spacing: { before: Math.round(240 * sp), after: 80 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: accent, space: 1 } }, children: [run(t, { bold: true, color: accent, size: Math.round(base * 1.1) })] })
  const contact = [p.email, p.phone, p.location, p.birthDate, p.nationality, p.drivingLicense, p.maritalStatus, ...p.links].filter(Boolean)
  const img = tpl.photo && p.photo ? [new ImageRun({ type: 'jpg', data: bytes(p.photo), transformation: { width: 90, height: 90 },
    floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.MARGIN, align: HorizontalPositionAlign.RIGHT }, verticalPosition: { relative: VerticalPositionRelativeFrom.PARAGRAPH, align: VerticalPositionAlign.TOP }, wrap: { type: TextWrappingType.SQUARE, side: TextWrappingSide.BOTH_SIDES } } })] : []
  const children: Paragraph[] = [
    new Paragraph({ heading: HeadingLevel.TITLE, alignment: align, children: [...img, run(p.fullName || 'Your name', { bold: true, size: Math.round(base * 2.2) })] }),
    ...(p.headline ? [new Paragraph({ alignment: align, children: [run(p.headline, { bold: true, color: accent, size: Math.round(base * 1.2) })] })] : []),
    ...(contact.length ? [new Paragraph({ alignment: align, spacing: { before: 60 }, children: [run(contact.join('  |  '), { color: '555555', size: Math.round(base * 0.9) })] })] : []),
    ...secs.flatMap(s => { const body = TAGGED.includes(s.type) ? tags(s) : rows(s); return body.length ? [heading(s.title), ...body] : [] }),
  ]
  return new Document({ title: cv.meta.title, creator: p.fullName || 'Folio',
    numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } } } }] }] },
    sections: [{ properties: { page: { size: { width: pw, height: ph }, margin: { top: M, bottom: M, left: M, right: M } } }, children }] })
}
export const docxBlob = (cv: CV) => Packer.toBlob(buildDocx(cv))