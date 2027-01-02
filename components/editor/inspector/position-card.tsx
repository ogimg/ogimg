'use client'

import { Move } from 'lucide-react'
import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react'
import { Card, SliderField, SwitchField } from '@/components/fields'
import { boundsToBox, unionBounds } from '@/lib/editor/geometry'
import {
  columns,
  rows,
  type Spot,
  sideOf,
  spotOf,
  spots,
} from '@/lib/editor/placement'
import type { Layer } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { useEditor, useEditorStore } from '../context'
import { useCommands } from '../use-commands'

/** A side as a share of the pad. The outer spots keep half a cell of room. */
const across = (side: number) => 0.5 + (side * (columns - 1)) / (2 * columns)
const down = (side: number) => 0.5 + (side * (rows - 1)) / (2 * rows)
const percent = (share: number) => `${share * 100}%`

/** The corners, the edges and the middle. The other spots are in between. */
const isMain = ({ x, y }: Spot) => Number.isInteger(x) && Number.isInteger(y)
const isSame = (a: Spot | undefined, b: Spot) => a?.x === b.x && a.y === b.y

function nameOf(spot: Spot) {
  if (!isMain(spot)) {
    const share = (side: number) => Math.round(((side + 1) / 2) * 100)
    return `${share(spot.x)}% across, ${share(spot.y)}% down`
  }
  const row = ['Top', 'Middle', 'Bottom'][spot.y + 1]
  return `${row} ${['left', 'center', 'right'][spot.x + 1]}`
}

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/**
 * The canvas in small, with a grid of spots on it. The dot is where the layer
 * is, also when that is between them. It glides to a spot that is picked and
 * leans toward one that is pointed at. Dragged, it goes anywhere, and catches
 * on a spot it comes close to.
 */
function Pad({
  layers,
  current,
  runsOff,
}: {
  layers: Layer[]
  current: Spot | undefined
  runsOff: boolean
}) {
  const store = useEditorStore()
  const commands = useCommands()
  const width = useEditor((state) => state.design.width)
  const height = useEditor((state) => state.design.height)
  const pad = useRef<HTMLDivElement>(null)
  const press = useRef<{ x: number; y: number; caught?: Spot } | null>(null)
  /** Set after a drag, so the click that ends it picks nothing. */
  const dragged = useRef(false)
  const [dragging, setDragging] = useState(false)
  const [aim, setAim] = useState<Spot | null>(null)

  const box = boundsToBox(unionBounds(layers))
  const here = current ?? sideOf(box, { width, height }, runsOff)
  const nearest = spots.reduce((best, spot) =>
    Math.hypot(spot.x - here.x, spot.y - here.y) <
    Math.hypot(best.x - here.x, best.y - here.y)
      ? spot
      : best,
  )
  const target = dragging ? null : aim
  const lean = (from: number, to: number | undefined) =>
    to === undefined ? from : from + (to - from) * 0.06

  function drag(event: PointerEvent<HTMLDivElement>) {
    const start = press.current
    if (!start) return
    if (!dragging) {
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 4)
        return
      event.currentTarget.setPointerCapture(event.pointerId)
      store.getState().beginGesture()
      setDragging(true)
      dragged.current = true
    }
    const area = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - area.left
    const y = event.clientY - area.top
    const caught = spots.find(
      (spot) =>
        Math.hypot(
          across(spot.x) * area.width - x,
          down(spot.y) * area.height - y,
        ) < 6,
    )
    if (caught && caught !== start.caught) playSound('tick')
    start.caught = caught
    const side = (share: number, count: number) =>
      Math.min(1, Math.max(-1, ((share - 0.5) * 2 * count) / (count - 1)))
    commands.slide(
      caught ?? {
        x: side(x / area.width, columns),
        y: side(y / area.height, rows),
      },
      runsOff,
    )
  }

  function release() {
    press.current = null
    if (!dragging) return
    setDragging(false)
    setAim(null)
    store.getState().endGesture()
  }

  function step(event: KeyboardEvent) {
    const move = arrows[event.key]
    if (!move) return
    event.preventDefault()
    // The arrow keys also nudge the layer on the canvas.
    event.stopPropagation()
    setAim(null)
    const at = spots.indexOf(nearest)
    const column = Math.min(columns - 1, Math.max(0, (at % columns) + move[0]))
    const row = Math.min(
      rows - 1,
      Math.max(0, Math.floor(at / columns) + move[1]),
    )
    const next = row * columns + column
    commands.place(spots[next], runsOff)
    pad.current?.querySelectorAll('button')[next]?.focus()
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the spots inside are buttons, and a drag is a shortcut for them.
    <div
      ref={pad}
      onKeyDown={step}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        dragged.current = false
        press.current = { x: event.clientX, y: event.clientY }
      }}
      onPointerMove={drag}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={() => {
        setAim(null)
        if (!dragging) press.current = null
      }}
      className="group/pad relative mx-auto grid max-h-54 w-full touch-none select-none rounded-[16px] bg-tile"
      style={{
        aspectRatio: Math.min(1.8, Math.max(1.3, width / height)),
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
      }}
    >
      {/* The ring that follows the pointer from spot to spot. */}
      <span
        aria-hidden
        className={cn(
          '-translate-x-1/2 -translate-y-1/2 pointer-events-none absolute size-6 rounded-full border-[1.5px] border-ink/45 bg-ink/8 transition-[left,top,opacity,scale] duration-320 ease-spring motion-reduce:transition-none',
          target ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
        )}
        style={{
          left: percent(across((target ?? here).x)),
          top: percent(down((target ?? here).y)),
        }}
      />
      {spots.map((spot) => (
        <button
          key={`${spot.x},${spot.y}`}
          type="button"
          aria-label={nameOf(spot)}
          aria-pressed={isSame(current, spot)}
          // One stop for the Tab key. The arrow keys do the rest.
          tabIndex={spot === nearest ? 0 : -1}
          onPointerEnter={({ pointerType }) => {
            if (pointerType !== 'touch') setAim(spot)
          }}
          onClick={() => {
            if (!dragged.current) commands.place(spot, runsOff)
            dragged.current = false
          }}
          className="group relative grid cursor-pointer place-items-center outline-none"
        >
          <span
            className={cn(
              'rounded-full transition-[scale,background-color] duration-260 ease-spring group-hover:scale-140 group-hover:bg-ink',
              isMain(spot)
                ? 'size-1.5 bg-foreground/36'
                : 'size-1 bg-foreground/22',
            )}
          />
        </button>
      ))}
      <span
        aria-hidden
        className={cn(
          '-translate-x-1/2 -translate-y-1/2 pointer-events-none absolute grid size-6 place-items-center rounded-full bg-panel shadow-float outline-2 outline-transparent outline-offset-2 transition-[left,top,scale] group-has-[:focus-visible]/pad:outline-ink ease-spring motion-reduce:transition-none dark:bg-white',
          dragging ? 'scale-115 duration-75' : 'duration-420',
        )}
        style={{
          left: percent(across(lean(here.x, target?.x))),
          top: percent(down(lean(here.y, target?.y))),
        }}
      >
        <span className="size-3 rounded-full bg-ink dark:bg-primary" />
      </span>
    </div>
  )
}

/** Where something is on the canvas, and how large it is there. */
export function PositionCard({ layers }: { layers: Layer[] }) {
  const commands = useCommands()
  const width = useEditor((state) => state.design.width)
  const height = useEditor((state) => state.design.height)
  const bounds = unionBounds(layers)
  const [wantsOff, setWantsOff] = useState(false)
  const current = spotOf(bounds, { width, height }, wantsOff)
  const runsOff = current ? current.runsOff : wantsOff
  const share = Math.round((boundsToBox(bounds).width / width) * 100)
  return (
    <Card id="position" title="Position" icon={Move} summary={`${share}% wide`}>
      <Pad layers={layers} current={current?.spot} runsOff={runsOff} />
      <SliderField
        label="Size"
        value={share}
        min={10}
        max={160}
        unit="%"
        onChange={(next) => commands.resize((next / 100) * width)}
      />
      <SwitchField
        label="Run off the edge"
        checked={runsOff}
        onChange={(next) => {
          setWantsOff(next)
          if (current) commands.place(current.spot, next)
        }}
      />
    </Card>
  )
}
