import type { Market, PageSize, SectionType } from './schema'
export type PersonalKey = 'birthDate' | 'nationality' | 'drivingLicense' | 'maritalStatus'
export type Use = 'common' | 'optional' | 'avoid'
export const TOPICS = ['Length', 'Photo', 'Personal details', 'Sections', 'Dates & language', 'Education & experience', 'Terminology'] as const
export type Topic = (typeof TOPICS)[number]
export const PERSONAL_LABEL: Record<PersonalKey, string> = { birthDate: 'Date of birth', nationality: 'Nationality', drivingLicense: 'Driving licence', maritalStatus: 'Marital status' }
export const PERSONAL_HINT: Record<PersonalKey, string> = { birthDate: 'e.g. 12/03/1996', nationality: 'e.g. Moroccan', drivingLicense: 'e.g. Permis B', maritalStatus: 'e.g. Single' }
export const USE_LABEL: Record<Use, string> = { common: 'Common', optional: 'Optional', avoid: 'Avoid' }
export interface MarketProfile {
  code: Market; flag: string; name: string; term: 'CV' | 'Resume'; photo: 'common' | 'optional' | 'discouraged'; pages: string; note: string; pageSize: PageSize
  idealPages: number; maxPages: number; dateExample: string
  order: SectionType[]; expect: SectionType[]; titles: Partial<Record<SectionType, string>>
  personal: Record<PersonalKey, Use>; guide: Record<Topic, string>
}
const P = (birthDate: Use, nationality: Use, drivingLicense: Use, maritalStatus: Use) => ({ birthDate, nationality, drivingLicense, maritalStatus })
export const MARKETS: Record<Market, MarketProfile> = {
  FR: { code: 'FR', flag: '🇫🇷', name: 'France', term: 'CV', photo: 'optional', pages: '1 page', pageSize: 'A4', idealPages: 1, maxPages: 2, dateExample: '09/2021',
    note: 'One page, reverse-chronological. A photo is common but optional; skip age and marital status.',
    order: ['summary', 'experience', 'education', 'skills', 'languages', 'certifications', 'projects', 'volunteering', 'interests'], expect: ['experience', 'education', 'skills', 'languages'],
    titles: { summary: 'Profil', experience: 'Expériences professionnelles', education: 'Formation', skills: 'Compétences', languages: 'Langues', projects: 'Projets', certifications: 'Certifications', volunteering: 'Engagements associatifs', interests: "Centres d'intérêt" },
    personal: P('avoid', 'optional', 'optional', 'avoid'),
    guide: { Length: 'One page is the norm; a second page is acceptable beyond roughly 10 years of experience.', Photo: 'Optional and no longer expected. If you add one, use a neutral, professional headshot.',
      'Personal details': 'Give email, phone, city and a LinkedIn link. Age and marital status are not needed; add "Permis B" only if useful.',
      Sections: 'Headline and short profile, then experience, education, skills, languages. Recent graduates can put Formation first.',
      'Dates & language': 'Dates as MM/AAAA. Write in French unless the role is in English. Give language levels with CEFR levels (B2, C1).',
      'Education & experience': 'Most recent first. Include internships (stages) and work-study (alternance), and name the school and diploma level.',
      Terminology: 'Say "CV", "Expériences professionnelles", "Formation", "Compétences" and "Centres d\'intérêt".' } },
  US: { code: 'US', flag: '🇺🇸', name: 'United States', term: 'Resume', photo: 'discouraged', pages: '1 page (2 if senior)', pageSize: 'LETTER', idealPages: 1, maxPages: 2, dateExample: 'Sep 2021',
    note: 'No photo, age or marital status. Lead with measurable achievements.',
    order: ['summary', 'experience', 'education', 'skills', 'certifications', 'projects', 'volunteering', 'languages', 'interests'], expect: ['experience', 'education', 'skills'],
    titles: { summary: 'Summary', experience: 'Professional Experience', education: 'Education', skills: 'Skills', languages: 'Languages', projects: 'Projects', certifications: 'Certifications', volunteering: 'Volunteer Experience', interests: 'Interests' },
    personal: P('avoid', 'avoid', 'avoid', 'avoid'),
    guide: { Length: 'One page is the norm; two pages only with about 10+ years of experience.', Photo: 'Do not include a photo.',
      'Personal details': 'City and state, email, phone and LinkedIn only. No age, marital status or nationality.',
      Sections: 'Optional short summary, then experience, education, skills. Add certifications or projects if relevant.',
      'Dates & language': 'US English, "Sep 2021 – Present". Use US Letter size.',
      'Education & experience': 'Most recent first. Start bullets with action verbs and show measurable results. Add GPA only if strong and recent.',
      Terminology: 'Say "resume", "Professional Experience", "Education", "Skills".' } },
  MA: { code: 'MA', flag: '🇲🇦', name: 'Morocco', term: 'CV', photo: 'common', pages: '1–2 pages', pageSize: 'A4', idealPages: 1, maxPages: 2, dateExample: '09/2021',
    note: 'Photo is widely used. Languages and a clear education section matter.',
    order: ['summary', 'experience', 'education', 'skills', 'languages', 'certifications', 'projects', 'volunteering', 'interests'], expect: ['experience', 'education', 'skills', 'languages'],
    titles: { summary: 'Profil', experience: 'Expériences professionnelles', education: 'Formation', skills: 'Compétences', languages: 'Langues', projects: 'Projets', certifications: 'Certifications', volunteering: 'Vie associative', interests: "Centres d'intérêt" },
    personal: P('common', 'common', 'optional', 'optional'),
    guide: { Length: 'One page for juniors, up to two for experienced profiles.', Photo: 'Commonly included. Use a neutral, professional photo.',
      'Personal details': 'Date of birth, nationality and city are often listed. Marital status is optional and increasingly omitted.',
      Sections: 'Profile, then experience and education (put your strongest first), skills, languages, interests.',
      'Dates & language': 'Dates as MM/AAAA or years only. French is the usual language; use English for multinationals and tech roles.',
      'Education & experience': 'Name the institution, city and diploma level (Bac+3, Bac+5). List internships and the final-year project (PFE).',
      Terminology: 'Headings are typically French: "Expériences professionnelles", "Formation", "Compétences", "Langues".' } },
  CA: { code: 'CA', flag: '🇨🇦', name: 'Canada', term: 'Resume', photo: 'discouraged', pages: '1–2 pages', pageSize: 'LETTER', idealPages: 2, maxPages: 2, dateExample: 'Sep 2021',
    note: 'No photo or personal details. Tailor keywords to each posting.',
    order: ['summary', 'experience', 'education', 'skills', 'languages', 'certifications', 'projects', 'volunteering', 'interests'], expect: ['experience', 'education', 'skills', 'languages'],
    titles: { summary: 'Summary', experience: 'Work Experience', education: 'Education', skills: 'Skills', languages: 'Languages', projects: 'Projects', certifications: 'Certifications', volunteering: 'Volunteer Experience', interests: 'Interests' },
    personal: P('avoid', 'avoid', 'avoid', 'avoid'),
    guide: { Length: 'One to two pages.', Photo: 'Do not include a photo.', 'Personal details': 'City and province, email, phone. Leave out age, marital status and SIN.',
      Sections: 'Summary, experience, education, skills. Language proficiency (English, French) is valued.',
      'Dates & language': 'Canadian English, "Sep 2021 – Present". French for Quebec roles. US Letter size.',
      'Education & experience': 'Most recent first with measurable results. Mention work authorisation only if it helps (citizen or permanent resident).',
      Terminology: 'Say "resume". Quebec employers often use "CV" and French headings.' } },
  UK: { code: 'UK', flag: '🇬🇧', name: 'United Kingdom', term: 'CV', photo: 'discouraged', pages: '2 pages', pageSize: 'A4', idealPages: 2, maxPages: 2, dateExample: 'Sep 2021',
    note: 'Two pages max, no photo. A short personal profile opens the CV.',
    order: ['summary', 'experience', 'education', 'skills', 'certifications', 'projects', 'volunteering', 'languages', 'interests'], expect: ['experience', 'education', 'skills'],
    titles: { summary: 'Personal Profile', experience: 'Work Experience', education: 'Education', skills: 'Skills', languages: 'Languages', projects: 'Projects', certifications: 'Certifications', volunteering: 'Volunteering', interests: 'Interests' },
    personal: P('avoid', 'avoid', 'optional', 'avoid'),
    guide: { Length: 'Two pages maximum; one page for early careers.', Photo: 'Do not include a photo.', 'Personal details': 'Name, email, phone and city or region. No date of birth, marital status or nationality.',
      Sections: 'Personal profile of three or four lines, then experience, education, skills.',
      'Dates & language': 'British English, "Sep 2021 – Present". A4 size.',
      'Education & experience': 'Most recent first. Give degree classification (for example 2:1) and, for early careers, A-levels.',
      Terminology: 'Say "CV", "Personal Profile", "Work Experience". "References available on request" is not needed.' } },
}
export const MARKET_LIST = Object.values(MARKETS)