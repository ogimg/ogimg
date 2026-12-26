'use client'

import { Move } from 'lucide-react'
import { useState } from 'react'
import { Card, SliderField, SwitchField } from '@/components/fields'
import { boundsToBox, unionBounds } from '@/lib/editor/geometry'
import { spotOf, spots } from '@/lib/editor/placement'
import type { Layer } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { useEditor } from '../context'
import { useCommands } from '../use-commands'

const names = {
  x: { [-1]: 'left', 0: 'center', 1: 'right' },
  y: { [-1]: 'Top', 0: 'Middle', 1: 'Bottom' },
}

/** Nine places to put something, and how large it is there. */
export function PositionCard({ layers }: { layers: Layer[] }) {
  const commands = useCommands()
  const width = useEditor((state) => state.design.width)
  const height = useEditor((state) => state.design.height)
  const bounds = unionBounds(layers)
  const current = spotOf(bounds, { width, height })
  const [wantsOff, setWantsOff] = useState(current?.runsOff ?? false)
  const runsOff = current ? current.runsOff : wantsOff
  const share = Math.round((boundsToBox(bounds).width / width) * 100)
  return (
    <Card id="position" title="Position" icon={Move} summary={`${share}% wide`}>
      <div
        className="mx-auto grid w-full grid-cols-3 gap-1 rounded-[16px] bg-tile p-1.5"
        style={{ aspectRatio: Math.min(2.2, Math.max(1.3, width / height)) }}
      >
        {spots.map((spot) => {
          const active = current?.spot.x === spot.x && current.spot.y === spot.y
          return (
            <button
              key={`${spot.x},${spot.y}`}
              type="button"
              aria-label={`${names.y[spot.y]} ${names.x[spot.x]}`}
              aria-pressed={active}
              onClick={() => commands.place(spot, runsOff)}
              className="group pressable grid place-items-center rounded-[11px] hover:bg-tile-strong aria-pressed:bg-panel aria-pressed:shadow-panel dark:aria-pressed:bg-tile-strong"
            >
              <span
                className={cn(
                  'rounded-[5px] bg-faint/50 transition-[width,height,background-color] duration-200 ease-out group-hover:bg-muted-foreground',
                  active ? 'h-4 w-7 bg-ink group-hover:bg-ink' : 'size-1.5',
                )}
              />
            </button>
          )
        })}
      </div>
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
