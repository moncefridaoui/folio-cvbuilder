import { useEffect, useRef, useState } from 'react'
import { loadImg, type Crop } from './imageUtils'
const F = 280, O = 480 // frame size on screen, exported image size
export default function PhotoCropper({ src, initial, onSave, onCancel }: { src: string; initial?: Crop; onSave: (out: string, crop: Crop) => void; onCancel: () => void }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null), [err, setErr] = useState('')
  const [zoom, setZoom] = useState(initial?.zoom ?? 1), [pos, setPos] = useState({ x: initial?.x ?? 0, y: initial?.y ?? 0 })
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null)
  useEffect(() => { loadImg(src).then(setImg).catch(e => setErr(e.message)) }, [src])
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onCancel(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onCancel])
  const s = img ? Math.max(F / img.naturalWidth, F / img.naturalHeight) * zoom : 1
  const w = img ? img.naturalWidth * s : 0, h = img ? img.naturalHeight * s : 0
  const clamp = (x: number, y: number) => ({ x: Math.max(-(w - F) / 2, Math.min((w - F) / 2, x)), y: Math.max(-(h - F) / 2, Math.min((h - F) / 2, y)) })
  const p = clamp(pos.x, pos.y)
  const save = () => {
    if (!img) return
    const c = document.createElement('canvas'); c.width = c.height = O; const k = O / F, ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, O, O)
    ctx.drawImage(img, (F / 2 + p.x - w / 2) * k, (F / 2 + p.y - h / 2) * k, w * k, h * k)
    onSave(c.toDataURL('image/jpeg', 0.9), { zoom, x: p.x, y: p.y })
  }
  return (<div className="overlay" onClick={onCancel}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="crop-t" onClick={e => e.stopPropagation()}>
    <h2 id="crop-t">Adjust photo</h2>
    {err ? <p className="note" role="alert">{err}</p> : !img ? <p className="muted">Loading…</p> : <>
      <p className="muted">Drag the photo to reposition it, or focus it and use the arrow keys.</p>
      <div className="crop-frame" style={{ width: F, height: F }} tabIndex={0} aria-label="Photo position"
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, x: p.x, y: p.y } }}
        onPointerMove={e => { const d = drag.current; if (d) setPos(clamp(d.x + e.clientX - d.px, d.y + e.clientY - d.py)) }}
        onPointerUp={() => { drag.current = null }}
        onKeyDown={e => { const m: Record<string, [number, number]> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }; const d = m[e.key]; if (d) { e.preventDefault(); setPos(clamp(p.x + d[0], p.y + d[1])) } }}>
        <img src={src} alt="" draggable={false} style={{ position: 'absolute', maxWidth: 'none', userSelect: 'none', pointerEvents: 'none', width: w, height: h, left: F / 2 + p.x - w / 2, top: F / 2 + p.y - h / 2 }} /></div>
      <label className="f">Zoom: {Math.round(zoom * 100)}%<input type="range" min="1" max="3" step="0.01" value={zoom} onChange={e => setZoom(+e.target.value)} /></label></>}
    <div className="row end"><button className="btn" onClick={() => { setZoom(1); setPos({ x: 0, y: 0 }) }} disabled={!img}>Reset</button><button className="btn" onClick={onCancel}>Cancel</button><button className="btn primary" onClick={save} disabled={!img}>Save photo</button></div>
  </div></div>)
}