'use client'

import { Dices } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { crafts } from '@/lib/editor/crafts'
import { createDesign, defaultBackdrop } from '@/lib/editor/create'
import { shuffleColors } from '@/lib/editor/gradient'
import type { CraftId, Size } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'

const shown: CraftId[] = [
  'paper',
  'ribbon',
  'overprint',
  'pleats',
  'stage',
  'mosaic',
]

const make = (craft: CraftId, colors: string[], size: Size) =>
  createDesign({
    id: craft,
    name: crafts[craft].name,
    ...size,
    backdrop: {
      ...defaultBackdrop,
      kind: 'craft',
      craft,
      seed: crafts[craft].seed,
      gradient: { type: 'mesh', angle: 135, stops: colors },
    },
  })

const tiles = shown.map((id) => ({
  id,
  design: make(id, crafts[id].colors, { width: 480, height: 360 }),
}))

/** Backgrounds made of paper, satin and ink, and new colors for them. */
export function CraftDemo() {
  const [craft, setCraft] = useState<CraftId>('paper')
  const [colors, setColors] = useState(crafts.paper.colors)
  const design = useMemo(
    () => make(craft, colors, { width: 1200, height: 620 }),
    [craft, colors],
  )

  return (
    <div className="grid gap-3">
      <div className="relative overflow-hidden rounded-[20px] shadow-panel">
        <DesignPreview
          design={design}
          width={1100}
          label={`${crafts[craft].name} background`}
        />
        <Tooltip label="New colors">
          <Button
            variant="secondary"
            size="icon"
            aria-label="Mix new colors"
            onClick={() => {
              setColors(
                shuffleColors({ type: 'mesh', angle: 135, stops: colors })
                  .stops,
              )
              playSound('toggle')
            }}
            className="absolute right-3 bottom-3 rounded-full shadow-float"
          >
            <Dices />
          </Button>
        </Tooltip>
      </div>
      <div className="grid grid-cols-6 gap-2 md:gap-2.5">
        {tiles.map((tile) => (
          <button
            key={tile.id}
            type="button"
            aria-label={crafts[tile.id].name}
            aria-pressed={tile.id === craft}
            onClick={() => {
              setCraft(tile.id)
              setColors(crafts[tile.id].colors)
              playSound('select')
            }}
            className="pressable overflow-hidden rounded-[13px] shadow-panel outline-2 outline-transparent outline-offset-2 transition-[outline-color] duration-150 hover:outline-ink/40 aria-pressed:outline-ink"
          >
            <DesignPreview design={tile.design} width={220} label="" />
          </button>
        ))}
      </div>
    </div>
  )
}
