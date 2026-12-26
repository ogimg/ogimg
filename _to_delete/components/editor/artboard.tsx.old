import { Maximize, Minus, Pipette, Plus } from 'lucide-react'
import { type PointerEvent, useRef, useState } from 'react'
import { palettes, tintDesign } from '@/lib/editor/templates'
import type { Design } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { DesignCanvas } from './design-canvas'
import styles from './editor.module.css'
import type { Section } from './inspector'

const clamp = (value: number) =>
  Math.max(0, Math.min(100, Math.round(value * 10) / 10))

type Drag = {
  startX: number
  startY: number
  width: number
  height: number
  x: number
  y: number
  pointerId: number
}

type Props = {
  design: Design
  section: Section
  update: (patch: Partial<Design>, mergeKey?: string) => void
  onEditText: () => void
  onDrop: (file: File) => void
}

export function Artboard({
  design,
  section,
  update,
  onEditText,
  onDrop,
}: Props) {
  const [zoom, setZoom] = useState(100)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<Drag | null>(null)
  const moveImage = section === 'Image' && !!design.screenshot
  const accent = design.background === 'solid' ? design.paper : design.accent

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return
    const { width, height } = event.currentTarget.getBoundingClientRect()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      width,
      height,
      x: moveImage ? design.imageX : design.x,
      y: moveImage ? design.imageY : design.y,
    }
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const state = drag.current
    if (!state || state.pointerId !== event.pointerId) return
    const x = clamp(
      state.x + ((event.clientX - state.startX) * 100) / state.width,
    )
    const y = clamp(
      state.y + ((event.clientY - state.startY) * 100) / state.height,
    )
    update(
      moveImage ? { imageX: x, imageY: y } : { x, y },
      moveImage ? 'drag-image' : 'drag-text',
    )
  }

  function tint(color: string) {
    update(tintDesign(design, color), 'tint')
  }

  return (
    <section
      className={styles.workspace}
      aria-label="Canvas"
      data-dragging={dragging}
      onDragOver={(event) => {
        event.preventDefault()
        if (event.dataTransfer.types.includes('Files')) setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        const file = event.dataTransfer.files[0]
        if (file) onDrop(file)
      }}
    >
      <div className={styles.zoom}>
        <button
          type="button"
          aria-label="Zoom out"
          disabled={zoom <= 50}
          onClick={() => setZoom(zoom - 10)}
        >
          <Minus />
        </button>
        <span>{zoom}%</span>
        <button
          type="button"
          aria-label="Zoom in"
          disabled={zoom >= 200}
          onClick={() => setZoom(zoom + 10)}
        >
          <Plus />
        </button>
        <button
          type="button"
          aria-label="Fit to screen"
          title="Fit to screen"
          onClick={() => setZoom(100)}
        >
          <Maximize />
        </button>
      </div>
      <div className={styles.viewport}>
        <div className={styles.scrollArea}>
          <button
            type="button"
            aria-label="Edit title or drag to reposition"
            onClick={(event) => {
              if (event.detail === 0) onEditText()
            }}
            className={styles.board}
            style={{
              width: `calc(min(100cqw, ${(100 * design.width) / design.height}cqh) * ${zoom / 100})`,
              aspectRatio: design.width / design.height,
            }}
            onPointerDown={start}
            onPointerMove={move}
            onLostPointerCapture={() => {
              drag.current = null
            }}
            onDoubleClick={onEditText}
          >
            <DesignCanvas design={design} />
          </button>
        </div>
      </div>
      <div className={styles.boardFooter}>
        <span>
          {dragging
            ? 'Drop to add image'
            : moveImage
              ? 'Drag to move image'
              : 'Drag to move text'}
        </span>
        <div className={styles.swatches}>
          {palettes.map((color) => (
            <button
              type="button"
              key={color}
              title={color}
              aria-label={`Set ${design.background === 'image' ? 'text color' : 'background accent'} to ${color}`}
              aria-pressed={
                (design.background === 'image' ? design.color : accent) ===
                color
              }
              onClick={() => {
                playSound('select')
                if (design.background === 'image') update({ color })
                else tint(color)
              }}
              style={{ backgroundColor: color }}
            />
          ))}
          <label title="Custom color">
            <Pipette size={16} />
            <input
              aria-label="Custom color"
              type="color"
              value={design.background === 'image' ? design.color : accent}
              onChange={(e) => {
                if (design.background === 'image')
                  update({ color: e.target.value }, 'color')
                else tint(e.target.value)
              }}
            />
          </label>
        </div>
      </div>
    </section>
  )
}
