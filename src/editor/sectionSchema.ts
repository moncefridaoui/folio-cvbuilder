import type { Section, SectionType } from '../domain/schema'
export interface Field { key: string; label: string; kind?: 'area' | 'lines' }
const dates: Field[] = [{ key: 'start', label: 'Start' }, { key: 'end', label: 'End' }]
const bullets: Field = { key: 'bullets', label: 'Achievements (one per line)', kind: 'lines' }
export const FIELDS: Record<SectionType, Field[]> = {
  summary: [{ key: 'text', label: 'Text', kind: 'area' }],
  experience: [{ key: 'role', label: 'Job title' }, { key: 'org', label: 'Company' }, ...dates, bullets],
  education: [{ key: 'degree', label: 'Degree' }, { key: 'org', label: 'School' }, ...dates],
  skills: [{ key: 'name', label: 'Skill' }],
  languages: [{ key: 'name', label: 'Language' }, { key: 'level', label: 'Level' }],
  projects: [{ key: 'name', label: 'Project' }, { key: 'org', label: 'Context' }, bullets],
  certifications: [{ key: 'name', label: 'Certification' }, { key: 'org', label: 'Issuer' }, { key: 'end', label: 'Year' }],
  volunteering: [{ key: 'role', label: 'Role' }, { key: 'org', label: 'Organisation' }, ...dates, bullets],
  interests: [{ key: 'name', label: 'Interest' }],
  custom: [{ key: 'name', label: 'Title' }, { key: 'text', label: 'Description', kind: 'area' }],
}
export const TYPE_LABEL: Record<SectionType, string> = { summary: 'Profile', experience: 'Experience', education: 'Education', skills: 'Skills', languages: 'Languages', projects: 'Projects', certifications: 'Certifications', volunteering: 'Volunteering', interests: 'Interests', custom: 'Custom section' }
export const newSection = (type: SectionType): Section => ({ id: crypto.randomUUID(), type, title: TYPE_LABEL[type], visible: true, items: [] })