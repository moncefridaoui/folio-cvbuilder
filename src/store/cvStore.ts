import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CV, Market } from '../domain/schema'
import { blankCV } from '../domain/sample'
interface State {
  cvs: CV[]
  create: (title: string, market: Market, withSample: boolean, templateId?: string) => string
  duplicate: (id: string) => void
  remove: (id: string) => void
  update: (id: string, fn: (c: CV) => CV) => void
}
export const useCVStore = create<State>()(persist((set, get) => ({
  cvs: [blankCV('Product Designer – Lyon', 'FR', true)],
  create: (title, market, withSample, templateId) => { const cv = blankCV(title.trim() || 'Untitled CV', market, withSample, templateId); set({ cvs: [cv, ...get().cvs] }); return cv.meta.id },
  duplicate: id => { const src = get().cvs.find(c => c.meta.id === id); if (!src) return
    const now = Date.now(), copy: CV = { ...structuredClone(src), meta: { ...src.meta, id: crypto.randomUUID(), title: src.meta.title + ' (copy)', createdAt: now, updatedAt: now } }
    set({ cvs: [copy, ...get().cvs] }) },
  remove: id => set({ cvs: get().cvs.filter(c => c.meta.id !== id) }),
  update: (id, fn) => set({ cvs: get().cvs.map(c => { if (c.meta.id !== id) return c; const n = fn(structuredClone(c)); n.meta.updatedAt = Date.now(); return n }) }),
}), { name: 'folio-cvs' }))