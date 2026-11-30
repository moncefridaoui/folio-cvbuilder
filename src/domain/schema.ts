export type Market = 'FR' | 'US' | 'MA' | 'CA' | 'UK'
export type PageSize = 'A4' | 'LETTER'
export type SectionType = 'summary'|'experience'|'education'|'skills'|'languages'|'projects'|'certifications'|'volunteering'|'interests'|'custom'
export interface Section { id: string; type: SectionType; title: string; visible: boolean; items: Record<string, unknown>[] }
export interface CV {
  meta: { id: string; title: string; market: Market; pageSize: PageSize; createdAt: number; updatedAt: number }
  profile: {
    fullName: string; headline: string; email: string; phone: string; location: string; links: string[]
    birthDate?: string; nationality?: string; drivingLicense?: string; maritalStatus?: string
    photo?: string; photoSrc?: string; photoCrop?: { zoom: number; x: number; y: number }
  }
  sections: Section[]
  style: { templateId: string; accent: string; fontFamily: string; fontScale: number; spacing?: number }
}