'use client'

import { Dices } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { SliderField } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { createDesign, defaultBackdrop } from '@/lib/editor/create'
import type { WallpaperId } from '@/lib/editor/types'
import { craftIds, dressed, litIds, wallpapers } from '@/lib/editor/wallpapers'
import { playSound } from '@/lib/sound'

const make = (
  id: WallpaperId,
  version: number,
  seed: number,
  width: number,
  height: number,
) =>
  createDesign({
    id: `${id}-${version}`,
    name: wallpapers[id].name,
    width,
    height,
    backdrop: {
      ...defaultBackdrop,
      kind: 'wallpaper',
      ...dressed(id, wallpapers[id].colorways[version]),
      seed,
    },
  })

/** Half from each set. The editor has the rest. */
const shown: WallpaperId[] = [...litIds.slice(0, 7), ...craftIds.slice(0, 7)]

const tiles = shown.map((id) => make(id, 0, wallpapers[id].seed, 480, 360))

/** A choice of wallpapers. The button steps through the colors of each. */
export function WallpaperDemo() {
  const [id, setId] = useState<WallpaperId>('drape')
  const [version, setVersion] = useState(0)
  const [seed, setSeed] = useState(wallpapers.drape.seed)
  const design = useMemo(
    () => make(id, version, seed, 1200, 640),
    [id, version, seed],
  )
  return (
    <div className="grid gap-2.5">
      <div className="overflow-hidden rounded-[20px] shadow-panel">
        <DesignPreview
          design={design}
          width={1200}
          label={`${design.name} wallpaper`}
        />
      </div>
      <div className="flex gap-2.5">
        <SliderField
          label="Variation"
          value={seed}
          min={0}
          max={8}
          step={0.05}
          onChange={setSeed}
          className="flex-1"
        />
        <Tooltip label="Other colors">
          <Button
            variant="tile"
            aria-label="Other colors"
            onClick={() => {
              setVersion((version + 1) % wallpapers[id].colorways.length)
              playSound('toggle')
            }}
            className="size-11 rounded-[14px] px-0"
          >
            <Dices />
          </Button>
        </Tooltip>
      </div>
      <div className="grid grid-cols-7 gap-2 md:gap-2.5">
        {tiles.map((tile, index) => (
          <button
            key={tile.id}
            type="button"
            aria-label={tile.name}
            title={tile.name}
            aria-pressed={shown[index] === id}
            onClick={() => {
              setId(shown[index])
              setVersion(0)
              setSeed(wallpapers[shown[index]].seed)
              playSound('select')
            }}
            className="pressable overflow-hidden rounded-[12px] shadow-panel outline-2 outline-transparent outline-offset-2 transition-[outline-color] duration-200 hover:outline-ink/40 aria-pressed:outline-ink"
          >
            <DesignPreview design={tile} width={220} label="" />
          </button>
        ))}
      </div>
    </div>
  )
}
