'use client'

import type { KeyboardEvent, ReactNode } from 'react'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

type SegmentedProps<T extends string> = {
  label: string
  value: T
  options: { value: T; label: ReactNode; title?: string }[]
  onChange: (value: T) => void
  /** A white track, for a place on the page where grey would disappear. */
  raised?: boolean
  /** Full pills, for the one menu that hangs under a pill. */
  round?: boolean
  className?: string
}

/** One choice from a few. The thumb slides, so the change is easy to follow. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  raised,
  round,
  className,
}: SegmentedProps<T>) {
  const index = options.findIndex((option) => option.value === value)

  function choose(next: T) {
    if (next === value) return
    onChange(next)
    playSound('select')
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[
      event.key
    ]
    if (!step) return
    event.preventDefault()
    const next = (index + step + options.length) % options.length
    choose(options[next].value)
    event.currentTarget
      .querySelectorAll<HTMLButtonElement>('[role="radio"]')
      [next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn(
        'relative flex h-11 p-1',
        round ? 'rounded-full' : 'rounded-[14px]',
        raised ? 'bg-panel shadow-panel' : 'bg-tile',
        className,
      )}
    >
      {index >= 0 && (
        <span
          aria-hidden
          className={cn(
            'absolute inset-y-1 left-1 transition-transform duration-260 ease-spring',
            round ? 'rounded-full' : 'rounded-[11px]',
            raised
              ? 'bg-tile-strong/80 dark:bg-tile-strong'
              : 'bg-panel shadow-panel dark:bg-tile-strong',
          )}
          style={{
            width: `calc((100% - 8px) / ${options.length})`,
            transform: `translateX(${index * 100}%)`,
          }}
        />
      )}
      {options.map((option, i) => (
        // biome-ignore lint/a11y/useSemanticElements: the thumb needs a button-shaped radio.
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          aria-label={option.title}
          title={option.title}
          tabIndex={i === Math.max(0, index) ? 0 : -1}
          onClick={() => choose(option.value)}
          className="relative flex flex-1 items-center justify-center gap-1.5 rounded-[11px] px-1 font-medium text-[13px] text-muted-foreground tracking-[-0.02em] transition-colors duration-150 hover:text-foreground aria-checked:text-foreground [&_svg]:size-4"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
