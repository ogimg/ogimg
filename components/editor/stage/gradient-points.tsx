'use client'

import { Lock, Trash2, Unlock } from 'lucide-react'
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { ColorPicker } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import {
  centerOf,
  gradientStyles,
  movePoint,
  pointsOf,
  removeColor,
  setColor,
  toggleLock,
} from '@/lib/editor/gradient'
import type { Gradient, Point } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { useEditor, useEditorStore } from '../context'

const steps: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/** A dot on the artboard that can be dragged, nudged with arrows or pressed. */
function Dot({
  at,
  label,
  color,
  open,
  onMove,
  onPress,
}: {
  at: Point
  label: string
  color?: string
  open?: boolean
  onMove: (point: Point, mergeKey?: string) => void
  onPress?: () => void
}) {
  const store = useEditorStore()
  const start = useRef<{ x: number; y: number; moved: boolean } | null>(null)

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    const from = start.current
    const board = event.currentTarget.parentElement?.getBoundingClientRect()
    if (!from || !board) return
    const far = Math.hypot(event.clientX - from.x, event.clientY - from.y)
    if (!from.moved && far < 3) return
    from.moved = true
    onMove({
      x: (event.clientX - board.left) / board.width,
      y: (event.clientY - board.top) / board.height,
    })
  }

  function finish() {
    const from = start.current
    start.current = null
    store.getState().endGesture()
    if (from && !from.moved) onPress?.()
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const step = steps[event.key]
    if (step) {
      event.preventDefault()
      event.stopPropagation()
      const size = event.shiftKey ? 0.05 : 0.01
      onMove({ x: at.x + step[0] * size, y: at.y + step[1] * size }, label)
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onPress?.()
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(event) => {
        if (event.button) return
        event.currentTarget.setPointerCapture(event.pointerId)
        start.current = { x: event.clientX, y: event.clientY, moved: false }
        store.getState().beginGesture()
      }}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      onKeyDown={onKeyDown}
      className={cn(
        '-translate-x-1/2 -translate-y-1/2 pointer-events-auto absolute grid size-6 cursor-grab touch-none place-items-center rounded-full border-[2.5px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.2),0_3px_10px_rgb(0_0_0/0.35)] transition-[scale] duration-150 ease-out hover:scale-115 active:cursor-grabbing',
        open && 'scale-125 hover:scale-125',
        !color && 'bg-white/25 backdrop-blur-sm',
      )}
      style={{
        left: `${at.x * 100}%`,
        top: `${at.y * 100}%`,
        backgroundColor: color,
      }}
    >
      {!color && <span className="size-1.5 rounded-full bg-white" />}
    </button>
  )
}

/**
 * The colors of a gradient, on the gradient. They show while the pointer is
 * over the stage and nothing is selected, so they never cover finished work.
 */
export function GradientPoints() {
  const backdrop = useEditor((state) => state.design.backdrop)
  const update = useEditor((state) => state.updateBackdrop)
  const idle = useEditor(
    (state) =>
      state.tool === 'select' &&
      !state.selection.length &&
      state.capturing === null,
  )
  const [open, setOpen] = useState<number | null>(null)
  const { gradient } = backdrop
  const { moves } = gradientStyles[gradient.type]
  const shown = idle && backdrop.kind === 'gradient' && moves !== 'nothing'
  useEffect(() => {
    if (!shown) setOpen(null)
  }, [shown])

  if (!shown) return null
  const change = (next: Gradient, mergeKey?: string) =>
    update({ gradient: next }, mergeKey)
  const points = pointsOf(gradient)
  const active = open !== null && open < gradient.stops.length ? open : null

  return (
    <div
      data-stage-ui
      className={cn(
        'pointer-events-none absolute inset-0 transition-opacity duration-200 focus-within:opacity-100 group-hover/stage:opacity-100 pointer-fine:opacity-0',
        active !== null && 'pointer-fine:opacity-100',
      )}
    >
      {moves === 'center' ? (
        <Dot
          at={centerOf(gradient)}
          label="Gradient center"
          onMove={(center, key) => change({ ...gradient, center }, key)}
        />
      ) : (
        <Popover
          open={active !== null}
          onOpenChange={(next) => !next && setOpen(null)}
        >
          {gradient.stops.map((color, index) => (
            <Dot
              // biome-ignore lint/suspicious/noArrayIndexKey: a color is its position in the list.
              key={index}
              at={points[index]}
              color={color}
              open={active === index}
              label={`Color ${index + 1}, ${color}`}
              onMove={(point, key) => {
                setOpen(null)
                change(movePoint(gradient, index, point), key)
              }}
              onPress={() => setOpen(active === index ? null : index)}
            />
          ))}
          {active !== null && (
            <>
              <PopoverAnchor
                className="absolute size-6 -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${points[active].x * 100}%`,
                  top: `${points[active].y * 100}%`,
                }}
              />
              <PopoverContent
                side="right"
                data-stage-ui
                onOpenAutoFocus={(event) => event.preventDefault()}
              >
                <ColorPicker
                  value={gradient.stops[active]}
                  onChange={(color) =>
                    change(setColor(gradient, active, color), `stop-${active}`)
                  }
                />
                <ColorActions
                  gradient={gradient}
                  index={active}
                  onChange={change}
                  onRemoved={() => setOpen(null)}
                />
              </PopoverContent>
            </>
          )}
        </Popover>
      )}
    </div>
  )
}

/** Keeps a color through a shuffle, or takes it out. */
export function ColorActions({
  gradient,
  index,
  onChange,
  onRemoved,
}: {
  gradient: Gradient
  index: number
  onChange: (gradient: Gradient) => void
  onRemoved: () => void
}) {
  const locked = Boolean(gradient.locks?.[index])
  return (
    <div className="mt-2.5 grid grid-cols-2 gap-1.5">
      <Button
        variant="tile"
        size="sm"
        aria-pressed={locked}
        className="h-9 rounded-xl"
        onClick={() => {
          onChange(toggleLock(gradient, index))
          playSound('toggle')
        }}
      >
        {locked ? <Unlock /> : <Lock />} {locked ? 'Unlock' : 'Lock'}
      </Button>
      <Button
        variant="danger"
        size="sm"
        className="h-9 rounded-xl"
        disabled={gradient.stops.length <= 2}
        onClick={() => {
          onRemoved()
          onChange(removeColor(gradient, index))
          playSound('remove')
        }}
      >
        <Trash2 /> Remove
      </Button>
    </div>
  )
}
