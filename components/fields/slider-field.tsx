'use client'

import { Slider } from 'radix-ui'
import { type ReactNode, useState } from 'react'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

type SliderFieldProps = {
  label: string
  icon?: ReactNode
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  /** Double-clicking the bar returns to this value. */
  reset?: number
  className?: string
}

/**
 * The whole bar is the control. The fill shows the value, the label sits
 * inside it, and the number on the right can be typed over.
 */
export function SliderField({
  label,
  icon,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  reset,
  className,
}: SliderFieldProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const decimals = step < 1 ? Math.ceil(-Math.log10(step)) : 0
  const shown = Number(value.toFixed(decimals))
  const clamp = (next: number) => Math.min(max, Math.max(min, next))

  function commit() {
    const next = Number.parseFloat(draft ?? '')
    if (Number.isFinite(next)) onChange(clamp(next))
    setDraft(null)
  }

  return (
    <div
      className={cn(
        'group relative h-11 overflow-hidden rounded-[14px] bg-tile',
        className,
      )}
    >
      <Slider.Root
        value={[clamp(value)]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => {
          if (next === value) return
          onChange(next)
          playSound('tick')
        }}
        onDoubleClick={() => reset !== undefined && onChange(reset)}
        className="absolute inset-0 flex touch-none select-none items-center"
      >
        <Slider.Track className="relative h-full grow cursor-ew-resize">
          <Slider.Range className="absolute h-full rounded-r-[5px] bg-foreground/[0.09] transition-colors duration-150 group-hover:bg-foreground/[0.13] dark:bg-white/[0.11] dark:group-hover:bg-white/[0.16]" />
        </Slider.Track>
        <Slider.Thumb
          aria-label={label}
          aria-valuetext={`${shown}${unit}`}
          className="-translate-x-2 block h-4.5 w-[3px] rounded-full bg-foreground/60 opacity-0 outline-offset-4 transition-[opacity,scale] duration-150 focus-visible:opacity-100 group-hover:opacity-100 group-active:scale-y-125"
        />
      </Slider.Root>
      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center gap-2 text-[13px] [&_svg]:size-4 [&_svg]:text-muted-foreground">
        {icon}
        {label}
      </span>
      <label className="absolute inset-y-0 right-0 flex items-center pr-3.5 pl-2 text-[13px] text-muted-foreground tabular-nums">
        <input
          aria-label={`${label} value`}
          inputMode="decimal"
          value={draft ?? String(shown)}
          onFocus={(event) => {
            setDraft(String(shown))
            event.currentTarget.select()
          }}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            event.stopPropagation()
            if (event.key === 'Enter') event.currentTarget.blur()
            if (event.key === 'Escape') {
              setDraft(null)
              event.currentTarget.blur()
            }
          }}
          style={{
            width: `${Math.max(2, (draft ?? String(shown)).length + 0.4)}ch`,
          }}
          className="bg-transparent text-right outline-none focus:text-foreground"
        />
        {unit}
      </label>
    </div>
  )
}
