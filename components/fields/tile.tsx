'use client'

import { ChevronDown } from 'lucide-react'
import { Children, type ReactNode, useState } from 'react'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

type TileProps = {
  selected?: boolean
  onSelect: () => void
  label: string
  /** Hides the caption under the picture. The label still names the button. */
  bare?: boolean
  children: ReactNode
  className?: string
}

/** A picture you can choose. Used for frames, backdrops, sizes and presets. */
export function Tile({
  selected = false,
  onSelect,
  label,
  bare,
  children,
  className,
}: TileProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={bare ? label : undefined}
      title={bare ? label : undefined}
      onClick={() => {
        onSelect()
        playSound('select')
      }}
      className={cn(
        'pressable group/tile block min-w-0 text-center',
        className,
      )}
    >
      <span
        className={cn(
          'relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[13px] bg-tile outline-2 outline-transparent outline-offset-2 transition-[outline-color,background-color] duration-150 group-hover/tile:bg-tile-strong',
          selected && 'outline-ink',
        )}
      >
        {children}
      </span>
      {!bare && (
        <span
          className={cn(
            'mt-1.5 block truncate text-xs transition-colors',
            selected ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          {label}
        </span>
      )}
    </button>
  )
}

type TileGridProps = {
  columns?: 2 | 3 | 4 | 5 | 6
  /** Shows only the first few until the person asks for the rest. */
  limit?: number
  children: ReactNode
}

export function TileGrid({ columns = 3, limit, children }: TileGridProps) {
  const [all, setAll] = useState(false)
  const tiles = Children.toArray(children)
  const folds = limit !== undefined && tiles.length > limit
  return (
    <div className="grid gap-2.5">
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {folds && !all ? tiles.slice(0, limit) : tiles}
      </div>
      {folds && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => {
            setAll(!all)
            playSound('toggle')
          }}
          className="pressable flex h-9 items-center justify-center gap-1.5 rounded-xl text-[13px] text-muted-foreground hover:bg-tile hover:text-foreground"
        >
          {all ? 'Show fewer' : `Show all ${tiles.length}`}
          <ChevronDown
            className={cn(
              'size-3.5 transition-transform duration-200 ease-out',
              all && 'rotate-180',
            )}
          />
        </button>
      )}
    </div>
  )
}
