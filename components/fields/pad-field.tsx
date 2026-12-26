'use client'

import { RotateCcw } from 'lucide-react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { playSound } from '@/lib/sound'

type PadFieldProps = {
  label: string
  x: number
  y: number
  /** Largest value in either direction. */
  range: number
  onChange: (x: number, y: number) => void
}

/** Two values on one surface. Drag the dot, or use the arrow keys. */
export function PadField({ label, x, y, range, onChange }: PadFieldProps) {
  const limit = (value: number) =>
    Math.round(Math.min(range, Math.max(-range, value)))
  // The middle is sticky, so it is easy to return to flat.
  const settle = (value: number) =>
    Math.abs(value) < range * 0.05 ? 0 : limit(value)

  function move(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const nextX = settle(
      ((event.clientX - box.left) / box.width - 0.5) * 2 * range,
    )
    const nextY = settle(
      ((event.clientY - box.top) / box.height - 0.5) * 2 * range,
    )
    if (nextX === x && nextY === y) return
    onChange(nextX, nextY)
    playSound('tick')
  }

  function nudge(event: KeyboardEvent) {
    const step = event.shiftKey ? 5 : 1
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const change = moves[event.key]
    if (!change) return
    event.preventDefault()
    event.stopPropagation()
    onChange(limit(x + change[0]), limit(y + change[1]))
  }

  return (
    <div className="relative">
      <div
        role="application"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the pad takes arrow keys.
        tabIndex={0}
        aria-label={`${label}: ${x} across, ${y} down. Use the arrow keys.`}
        onKeyDown={nudge}
        onDoubleClick={() => onChange(0, 0)}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          move(event)
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            move(event)
        }}
        className="relative h-32 cursor-crosshair touch-none overflow-hidden rounded-[14px] bg-tile bg-[radial-gradient(var(--tile-strong)_1.2px,transparent_1.2px)] bg-[length:14px_14px] bg-center"
      >
        <span className="absolute inset-x-0 top-1/2 h-px bg-foreground/10" />
        <span className="absolute inset-y-0 left-1/2 w-px bg-foreground/10" />
        <span
          className="-translate-x-1/2 -translate-y-1/2 absolute size-5 rounded-full border-[5px] border-panel bg-ink shadow-float"
          style={{
            left: `${(x / range + 1) * 50}%`,
            top: `${(y / range + 1) * 50}%`,
          }}
        />
        <span className="pointer-events-none absolute top-2.5 left-3.5 text-[13px]">
          {label}
        </span>
        <span className="pointer-events-none absolute right-3.5 bottom-2.5 text-muted-foreground text-xs tabular-nums">
          {x}°, {y}°
        </span>
      </div>
      {(x !== 0 || y !== 0) && (
        <button
          type="button"
          aria-label={`Reset ${label.toLowerCase()}`}
          title="Reset"
          onClick={() => onChange(0, 0)}
          className="pressable absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-[10px] text-muted-foreground hover:bg-tile-strong hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
        </button>
      )}
    </div>
  )
}
