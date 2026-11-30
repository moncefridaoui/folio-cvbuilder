import type { Market } from '../domain/schema'
export type Layout = 'single' | 'ledger' | 'band' | 'sidebar-left' | 'sidebar-right' | 'timeline'
export type Category = 'ATS Professional' | 'Modern Minimalist' | 'Corporate' | 'Academic' | 'Creative' | 'Student / Graduate' | 'Experienced Professional'
export interface Template {
  id: string; name: string; description: string; category: Category
  markets: Market[]; ats: 'full' | 'partial' | 'no'; pages: '1 page' | '1–2 pages' | '2 pages'
  layout: Layout; accent: string; font: string; heading: 'rule' | 'plain' | 'accent' | 'fill'
  density: 'tight' | 'normal' | 'airy'; center?: boolean; photo?: boolean; bars?: boolean; eduFirst?: boolean
}
const ALL: Market[] = ['FR', 'US', 'MA', 'CA', 'UK']
const SANS = "'Public Sans', Arial, sans-serif", SERIF = "Georgia, 'Times New Roman', serif"
export const CATEGORIES: Category[] = ['ATS Professional', 'Modern Minimalist', 'Corporate', 'Academic', 'Creative', 'Student / Graduate', 'Experienced Professional']
export const TEMPLATES: Template[] = [
  { id: 'ats-classic', name: 'Classic ATS', description: 'Plain single column, standard headings, ruled sections. The safest choice.', category: 'ATS Professional', markets: ALL, ats: 'full', pages: '1–2 pages', layout: 'single', accent: '#1f2a44', font: SANS, heading: 'rule', density: 'normal' },
  { id: 'ats-compact', name: 'Compact ATS', description: 'Dense layout that fits a full career on one page.', category: 'ATS Professional', markets: ['US', 'CA', 'UK', 'FR'], ats: 'full', pages: '1 page', layout: 'single', accent: '#2b2f36', font: SANS, heading: 'plain', density: 'tight' },
  { id: 'minimal-air', name: 'Airy', description: 'Generous white space and a single quiet accent colour.', category: 'Modern Minimalist', markets: ALL, ats: 'full', pages: '1 page', layout: 'single', accent: '#2f5bff', font: SANS, heading: 'accent', density: 'airy' },
  { id: 'ledger', name: 'Ledger', description: 'Section names in a narrow left column, content on the right.', category: 'Modern Minimalist', markets: ['FR', 'UK', 'CA', 'US'], ats: 'partial', pages: '1–2 pages', layout: 'ledger', accent: '#1f7a5a', font: SANS, heading: 'accent', density: 'normal' },
  { id: 'corporate-band', name: 'Boardroom', description: 'Full-width coloured header band over a structured body.', category: 'Corporate', markets: ['US', 'CA', 'UK', 'FR', 'MA'], ats: 'partial', pages: '1–2 pages', layout: 'band', accent: '#16365c', font: SANS, heading: 'fill', density: 'normal', photo: true },
  { id: 'academic', name: 'Scholar', description: 'Serif, centred header, built for publications and long education sections.', category: 'Academic', markets: ['UK', 'US', 'CA', 'FR'], ats: 'full', pages: '2 pages', layout: 'single', accent: '#4a1d2f', font: SERIF, heading: 'rule', density: 'normal', center: true },
  { id: 'creative-sidebar', name: 'Studio', description: 'Coloured sidebar with photo, contact, skill bars and languages.', category: 'Creative', markets: ['FR', 'MA'], ats: 'no', pages: '1 page', layout: 'sidebar-left', accent: '#7a2f6b', font: SANS, heading: 'accent', density: 'normal', photo: true, bars: true },
  { id: 'student', name: 'Fresh Start', description: 'Education first, skills on the side. Made for graduates and first jobs.', category: 'Student / Graduate', markets: ['FR', 'MA', 'UK', 'CA'], ats: 'partial', pages: '1 page', layout: 'sidebar-right', accent: '#c2410c', font: SANS, heading: 'accent', density: 'normal', photo: true, eduFirst: true },
  { id: 'executive', name: 'Executive', description: 'Centred serif header and measured spacing for senior roles.', category: 'Experienced Professional', markets: ALL, ats: 'full', pages: '2 pages', layout: 'single', accent: '#222222', font: SERIF, heading: 'plain', density: 'airy', center: true },
  { id: 'timeline', name: 'Milestones', description: 'A vertical timeline that makes career progression easy to follow.', category: 'Experienced Professional', markets: ['FR', 'MA', 'UK', 'CA'], ats: 'partial', pages: '1–2 pages', layout: 'timeline', accent: '#0e7490', font: SANS, heading: 'accent', density: 'normal', photo: true },
]
export const getTemplate = (id: string) => TEMPLATES.find(t => t.id === id) ?? TEMPLATES[0]
export const ATS_LABEL = { full: 'ATS-friendly', partial: 'Mostly ATS-friendly', no: 'Not for ATS' } as const
