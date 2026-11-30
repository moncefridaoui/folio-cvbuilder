import type { CV, Market, Section, SectionType } from './schema'
import { MARKETS } from './markets'
import { getTemplate } from '../templates/registry'
export function blankCV(title: string, market: Market, withSample: boolean, templateId = 'ats-classic'): CV {
  const tpl = getTemplate(templateId), now = Date.now()
  const s = (id: string, type: SectionType, t: string, items: Record<string, unknown>[] = []): Section => ({ id, type, title: t, visible: true, items })
  return {
    meta: { id: crypto.randomUUID(), title, market, pageSize: MARKETS[market].pageSize, createdAt: now, updatedAt: now },
    profile: withSample
      ? { fullName: 'Amina Benali', headline: 'Product Designer', email: 'amina.benali@example.com', phone: '+33 6 12 34 56 78', location: 'Lyon, France', links: ['linkedin.com/in/aminabenali'] }
      : { fullName: '', headline: '', email: '', phone: '', location: '', links: [] },
    sections: withSample ? [
      s('summary','summary','Profile',[{ text: 'Product designer with 6 years of experience shipping accessible web products.' }]),
      s('exp','experience','Experience',[{ role:'Senior Product Designer', org:'Northwind', start:'2021', end:'Present', bullets:['Led redesign that raised onboarding completion by 18%'] }]),
      s('edu','education','Education',[{ degree:'MSc Human-Computer Interaction', org:'Université Lyon 1', start:'2016', end:'2018' }]),
      s('skills','skills','Skills',[{ name:'Figma' },{ name:'User research' },{ name:'Design systems' }]),
      s('lang','languages','Languages',[{ name:'Arabic', level:'Native' },{ name:'French', level:'Fluent' },{ name:'English', level:'C1' }]),
    ] : [s('summary','summary','Profile'), s('exp','experience','Experience'), s('edu','education','Education'), s('skills','skills','Skills')],
    style: { templateId: tpl.id, accent: tpl.accent, fontFamily: tpl.font, fontScale: 1 },
  }
}
