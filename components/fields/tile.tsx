'use client'

import type { ReactNode } from 'react'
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

export const TileGrid = ({
  columns = 3,
  children,
}: {
  columns?: 2 | 3 | 4 | 5 | 6
  children: ReactNode
}) => (
  <div
    className="grid gap-2"
    style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
  >
    {children}
  </div>
)
