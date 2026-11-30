import { useRef, useState } from 'react'
import type { CV } from '../domain/schema'
import { MARKETS } from '../domain/markets'
import { TEMPLATES, getTemplate } from '../templates/registry'
import type { Edit } from './ContentPanel'
import PhotoCropper from './PhotoCropper'
import { readDownscaled, type Crop } from './imageUtils'
export default function PhotoField({ cv, edit }: { cv: CV; edit: Edit }) {
  const p = cv.profile, tpl = getTemplate(cv.style.templateId), mk = MARKETS[cv.meta.market]
  const [pending, setPending] = useState<string | null>(null), [recrop, setRecrop] = useState(false), [err, setErr] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const pick = async (f?: File) => {
    if (!f) return; setErr('')
    try { setPending(await readDownscaled(f)) } catch (e) { setErr((e as Error).message) }
    if (input.current) input.current.value = ''
  }
  const save = (out: string, crop: Crop, src?: string) => edit(c => { c.profile.photo = out; c.profile.photoCrop = crop; if (src) c.profile.photoSrc = src })
  return (<div className="photo-field">
    <div className="ph-row">{p.photo ? <img className="ph-prev" src={p.photo} alt="Your profile photo" /> : <div className="ph-prev" aria-hidden />}
      <button className="btn sm" onClick={() => input.current?.click()}>{p.photo ? 'Replace photo' : 'Upload photo'}</button>
      {p.photoSrc && <button className="btn sm" onClick={() => setRecrop(true)}>Reposition</button>}
      {p.photo && <button className="btn sm danger" onClick={() => edit(c => { delete c.profile.photo; delete c.profile.photoSrc; delete c.profile.photoCrop })}>Remove</button>}
      <input ref={input} type="file" accept="image/*" hidden onChange={e => pick(e.target.files?.[0])} /></div>
    {err && <p className="note" role="alert" style={{ color: 'var(--danger)' }}>{err}</p>}
    <p className="note">{mk.photo === 'discouraged' ? `Photos are not expected on ${mk.name} ${mk.term}s and many recruiters prefer none.` : mk.photo === 'common' ? `A photo is commonly included on ${mk.name} ${mk.term}s.` : `A photo is optional on ${mk.name} ${mk.term}s.`}
      {!tpl.photo && ` The ${tpl.name} template does not show a photo. Photo templates: ${TEMPLATES.filter(t => t.photo).map(t => t.name).join(', ')}.`}</p>
    {pending && <PhotoCropper src={pending} onCancel={() => setPending(null)} onSave={(o, c) => { save(o, c, pending); setPending(null) }} />}
    {recrop && p.photoSrc && <PhotoCropper src={p.photoSrc} initial={p.photoCrop} onCancel={() => setRecrop(false)} onSave={(o, c) => { save(o, c); setRecrop(false) }} />}
  </div>)
}