import { useState } from 'react'
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { CV, Section, SectionType } from '../domain/schema'
import { TYPE_LABEL, newSection } from './sectionSchema'
import type { Edit } from './ContentPanel'
import { MARKETS } from '../domain/markets'
function Row({ s, i, count, edit, move }: { s: Section; i: number; count: number; edit: Edit; move: (i: number, d: number) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: s.id })
  return (<li ref={setNodeRef} className={isDragging ? 'dragging' : ''} style={{ transform: CSS.Transform.toString(transform), transition }}>
    <button className="handle" aria-label={`Drag to reorder ${s.title}`} {...attributes} {...listeners}>⠿</button>
    <input className="grow" aria-label="Section title" value={s.title} onChange={e => edit(c => { c.sections[i].title = e.target.value })} />
    <label className="check"><input type="checkbox" checked={s.visible} onChange={e => edit(c => { c.sections[i].visible = e.target.checked })} />Show</label>
    <button className="btn sm" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
    <button className="btn sm" aria-label="Move down" disabled={i === count - 1} onClick={() => move(i, 1)}>↓</button>
    <button className="btn sm" onClick={() => edit(c => { const n = structuredClone(c.sections[i]); n.id = crypto.randomUUID(); n.title += ' (copy)'; c.sections.splice(i + 1, 0, n) })}>Duplicate</button>
    <button className="btn sm danger" onClick={() => { if (confirm(`Delete section “${s.title}”?`)) edit(c => { c.sections.splice(i, 1) }) }}>Delete</button>
  </li>)
}
export default function SectionsPanel({ cv, edit }: { cv: CV; edit: Edit }) {
  const [type, setType] = useState<SectionType>('projects')
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
  const move = (i: number, d: number) => edit(c => { const j = i + d; if (j < 0 || j >= c.sections.length) return; [c.sections[i], c.sections[j]] = [c.sections[j], c.sections[i]] })
  const onEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    edit(c => { const a = c.sections.findIndex(s => s.id === active.id), b = c.sections.findIndex(s => s.id === over.id); c.sections = arrayMove(c.sections, a, b) })
  }
  return (<div>
    <p className="note">Drag the handle to reorder, or use the arrows. With the handle focused, press Space, then the arrow keys.</p>
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onEnd}>
      <SortableContext items={cv.sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
        <ul className="seclist">{cv.sections.map((s, i) => <Row key={s.id} s={s} i={i} count={cv.sections.length} edit={edit} move={move} />)}</ul></SortableContext></DndContext>
    <div className="row"><select aria-label="Section type" value={type} onChange={e => setType(e.target.value as SectionType)}>{(Object.keys(TYPE_LABEL) as SectionType[]).map(t => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}</select>
      <button className="btn primary sm" onClick={() => edit(c => { const s = newSection(type); s.title = MARKETS[c.meta.market].titles[type] ?? s.title; c.sections.push(s) })}>Add section</button></div>
  </div>)
}