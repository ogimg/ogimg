'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

type NumberFieldProps = {
  label: string
  /** The short mark shown inside the field, such as "W". */
  mark: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  className?: string
}

/** A whole number to type. It applies on Enter or when you leave the field. */
export function NumberField({
  label,
  mark,
  value,
  min,
  max,
  onChange,
  className,
}: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null)

  function commit() {
    const next = Number.parseInt(draft ?? '', 10)
    setDraft(null)
    if (!Number.isFinite(next)) return
    const allowed = Math.min(max, Math.max(min, next))
    if (allowed !== value) onChange(allowed)
  }

  return (
    <label
      className={cn(
        'flex h-11 min-w-0 cursor-text items-center gap-2 rounded-[14px] bg-tile px-3.5 text-[13px] outline-2 outline-transparent transition-[outline-color] duration-150 focus-within:outline-ink',
        className,
      )}
    >
      <span aria-hidden className="text-muted-foreground">
        {mark}
      </span>
      <input
        aria-label={label}
        inputMode="numeric"
        value={draft ?? String(Math.round(value))}
        onFocus={(event) => {
          setDraft(String(Math.round(value)))
          event.currentTarget.select()
        }}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          event.stopPropagation()
          if (event.key === 'Enter') event.currentTarget.blur()
          if (event.key === 'Escape') setDraft(null)
        }}
        className="w-full min-w-0 bg-transparent text-right tabular-nums outline-none"
      />
    </label>
  )
}
