import React, { useRef, useState } from 'react'
import { getStroke } from 'perfect-freehand'
import { Pen, Highlighter, Eraser, Undo2, Redo2, Check } from 'lucide-react'
const inks = ['#262439', '#7651d6', '#3173ce', '#18a08a', '#dc566d', '#ffdc49']
function outline(points, size) {
  const path = getStroke(points, { size, thinning: 0.25, smoothing: 0.6, streamline: 0.4, last: true })
  return path.length ? 'M' + path.map((p) => p.map(Math.round).join(',')).join('L') + 'Z' : ''
}
export function Drawing({ strokes }) {
  return (
    <svg viewBox="0 0 720 370" role="img" aria-label="Handwritten sketch">
      {strokes.map((s, i) => (
        <path key={i} fill={s.color} d={s.path} opacity={s.opacity} />
      ))}
    </svg>
  )
}
export function Ink({ initial = [], save }) {
  const [color, setColor] = useState(inks[0]),
    [tool, setTool] = useState('Pen')
  const [past, setPast] = useState([initial]),
    [future, setFuture] = useState([])
  const [draft, preview] = useState(null)
  const current = past.at(-1)
  const points = useRef([])
  function commit(next) {
    setPast((p) => [...p.slice(-39), next])
    setFuture([])
    preview(null)
  }
  function draw(e) {
    const b = e.currentTarget.getBoundingClientRect()
    const x = (720 * (e.clientX - b.x)) / b.width,
      y = (370 * (e.clientY - b.y)) / b.height
    points.current.push([x, y])
    if (tool === 'Eraser') {
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.lineWidth = 18
      preview(
        current.filter(
          (s) => !points.current.some(([a, b]) => ctx.isPointInStroke(new Path2D(s.path), a, b)),
        ),
      )
    } else
      preview([
        ...current,
        {
          path: outline(points.current, tool === 'Pen' ? 3.5 : 22),
          opacity: tool === 'Pen' ? 1 : 0.4,
          color,
        },
      ])
  }
  return (
    <>
      <div className="ink-tools">
        {[
          [Pen, 'Pen'],
          [Highlighter, 'Highlighter'],
          [Eraser, 'Eraser'],
        ].map(([I, name]) => (
          <button
            key={name}
            title={name}
            className={tool === name ? 'active' : ''}
            onClick={() => {
              setTool(name)
              if (name !== 'Eraser') setColor(inks[name === 'Pen' ? 0 : 5])
            }}
          >
            <I />
          </button>
        ))}
        <i />
        {inks.map((c) => (
          <button
            key={c}
            aria-label={'Ink ' + c}
            className={'swatch ' + (c === color ? 'picked' : '')}
            style={{ background: c }}
            onClick={() => {
              setColor(c)
              if (tool === 'Eraser') setTool('Pen')
            }}
          />
        ))}
        <i />
        <button
          title="Undo stroke"
          disabled={past.length < 2}
          onClick={() => {
            setFuture([...future, current])
            setPast(past.slice(0, -1))
          }}
        >
          <Undo2 />
        </button>
        <button
          title="Redo stroke"
          disabled={!future.length}
          onClick={() => {
            setPast([...past, future.at(-1)])
            setFuture(future.slice(0, -1))
          }}
        >
          <Redo2 />
        </button>
      </div>
      <div
        className="sketchpad"
        onPointerDown={(e) => {
          if (!e.isPrimary) return
          e.currentTarget.setPointerCapture(e.pointerId)
          points.current = []
          draw(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) draw(e)
        }}
        onLostPointerCapture={(e) => {
          if (e.isPrimary && draft) commit(draft)
        }}
      >
        <Drawing strokes={draft || current} />
      </div>
      <footer>
        <span>Use a pen, finger or mouse</span>
        <button className="primary" disabled={!current.length} onClick={() => save(current)}>
          <Check />
          Save sketch
        </button>
      </footer>
    </>
  )
}
