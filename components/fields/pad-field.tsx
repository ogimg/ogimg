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

  const left = `${(x / range + 1) * 50}%`
  const top = `${(y / range + 1) * 50}%`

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
        className="group/pad relative h-34 cursor-crosshair touch-none overflow-hidden rounded-[16px] bg-tile outline-offset-2"
      >
        {/* Dots on the axes too, and brighter ones around the handle. */}
        <span className="absolute inset-0 bg-[radial-gradient(circle,currentColor_1.25px,transparent_1.6px)] bg-[length:16px_16px] bg-[position:50%_50%] text-foreground/20" />
        <span
          className="absolute inset-0 bg-[radial-gradient(circle,currentColor_1.7px,transparent_2.1px)] bg-[length:16px_16px] bg-[position:50%_50%] text-ink"
          style={{
            maskImage: `radial-gradient(circle 46px at ${left} ${top}, #000 30%, transparent)`,
          }}
        />
        <span className="absolute inset-x-0 top-1/2 h-px bg-foreground/22" />
        <span className="absolute inset-y-0 left-1/2 w-px bg-foreground/22" />
        {/* How far it is from flat, as a line from the middle. */}
        <svg aria-hidden className="absolute inset-0 size-full text-ink">
          <title>{label}</title>
          <line
            x1="50%"
            y1="50%"
            x2={left}
            y2={top}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </svg>
        <span className="-translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-1/2 size-1.5 rounded-full bg-ink" />
        <span
          className="-translate-x-1/2 -translate-y-1/2 absolute grid size-7 place-items-center rounded-full bg-panel shadow-[0_0_0_5px_color-mix(in_oklab,var(--ink),transparent_84%),0_2px_8px_rgb(11_11_40/0.28)] transition-[scale,box-shadow] duration-200 ease-out group-hover/pad:scale-110 group-active/pad:scale-95 dark:bg-white"
          style={{ left, top }}
        >
          <span className="size-3.5 rounded-full bg-ink dark:bg-primary" />
        </span>
        <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-tile/85 px-1.5 py-0.5 text-[13px]">
          {label}
        </span>
        <span className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-panel px-2 py-0.5 text-xs tabular-nums shadow-panel">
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
