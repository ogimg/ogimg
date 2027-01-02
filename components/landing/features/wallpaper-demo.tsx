'use client'

import { Dices, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { SliderField } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { createDesign, defaultBackdrop } from '@/lib/editor/create'
import { gallery, galleryPath, isGallery } from '@/lib/editor/gallery'
import type { Backdrop } from '@/lib/editor/types'
import { dressed, wallpapers } from '@/lib/editor/wallpapers'
import { playSound } from '@/lib/sound'

const shown = [
  'first-light',
  'plum-haze',
  'blue-prism',
  'citron-orbit',
  'violet-prism',
  'reeded-poppies',
] as const
type Sample = (typeof shown)[number]

const make = (id: Sample, adjustment = 0, version = 0) => {
  const patch: Partial<Backdrop> = isGallery(id)
    ? { wallpaper: id, blur: adjustment }
    : {
        ...dressed(id, wallpapers[id].colorways[version]),
        seed: wallpapers[id].seed + adjustment / 18,
      }
  return createDesign({
    id: `wallpaper-${id}`,
    name: isGallery(id) ? gallery[id] : wallpapers[id].name,
    width: 1200,
    height: 630,
    backdrop: { ...defaultBackdrop, kind: 'wallpaper', ...patch },
  })
}

const tiles = shown.map((id) => ({ id, design: make(id) }))

/** Only the selected photograph needs the full resolution file. */
export function WallpaperDemo() {
  const [id, setId] = useState<Sample>(shown[0])
  const [adjustment, setAdjustment] = useState(0)
  const [version, setVersion] = useState(0)
  const design = useMemo(
    () => make(id, adjustment, version),
    [id, adjustment, version],
  )
  const photo = isGallery(id)
  const action = photo ? 'Reset blur' : 'Other colors'
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="relative aspect-[40/21] flex-1 overflow-hidden rounded-[20px] shadow-panel">
        <DesignPreview
          design={design}
          width={1200}
          label={`${design.name} wallpaper`}
          className="absolute inset-0 size-full object-cover"
        />
      </div>
      <div className="flex gap-2.5">
        <SliderField
          label={photo ? 'Blur' : 'Variation'}
          value={adjustment}
          min={photo ? 0 : -135}
          max={photo ? 60 : 135}
          reset={0}
          unit={photo ? ' px' : '°'}
          onChange={setAdjustment}
          className="flex-1"
        />
        <Tooltip label={action}>
          <Button
            variant="tile"
            aria-label={action}
            onClick={() => {
              if (photo) setAdjustment(0)
              else setVersion((version + 1) % wallpapers[id].colorways.length)
              playSound('toggle')
            }}
            className="size-11 rounded-[14px] px-0"
          >
            {photo ? <RotateCcw /> : <Dices />}
          </Button>
        </Tooltip>
      </div>
      <div className="grid grid-cols-6 gap-2 md:gap-2.5">
        {tiles.map(({ id: option, design: tile }) => (
          <button
            key={option}
            type="button"
            title={tile.name}
            aria-label={tile.name}
            aria-pressed={option === id}
            onClick={() => {
              setId(option)
              setVersion(0)
              setAdjustment(0)
              playSound('select')
            }}
            className="pressable aspect-[4/3] overflow-hidden rounded-[12px] bg-cover bg-center shadow-panel outline-2 outline-transparent outline-offset-2 transition-[outline-color] duration-200 hover:outline-ink/40 aria-pressed:outline-ink"
            style={
              isGallery(option)
                ? { backgroundImage: `url(${galleryPath(option, true)})` }
                : undefined
            }
          >
            {!isGallery(option) && (
              <DesignPreview
                design={tile}
                width={320}
                fixed
                label=""
                className="size-full object-cover"
              />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
