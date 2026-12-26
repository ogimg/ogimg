'use client'

import { Mountain, Shuffle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import {
  Card,
  SliderField,
  SwitchField,
  Tile,
  TileGrid,
} from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import type { Backdrop, WallpaperId } from '@/lib/editor/types'
import { craftIds, dressed, litIds, wallpapers } from '@/lib/editor/wallpapers'
import { playSound } from '@/lib/sound'
import { useEditor } from '../../context'
import { thumb } from './thumb'

const tileOf = (id: WallpaperId, stops?: string[]) => {
  const patch = dressed(id, stops)
  return { patch, design: thumb({ kind: 'wallpaper', ...patch }) }
}

const sets: { title: string; ids: WallpaperId[] }[] = [
  { title: 'Rendered', ids: litIds },
  { title: 'Handmade', ids: craftIds },
]

/** Every wallpaper as it comes, or in the colors that are already in use. */
export function WallpaperPicker({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const [mine, setMine] = useState(false)
  const { wallpaper, gradient } = backdrop
  const own = mine ? gradient.stops.join() : ''
  const groups = useMemo(
    () =>
      sets.map(({ title, ids }) => ({
        title,
        options: ids.map((id) => ({
          id,
          ...tileOf(id, own ? own.split(',') : undefined),
        })),
      })),
    [own],
  )
  return (
    <>
      {groups.map(({ title, options }) => (
        <section key={title} aria-label={title} className="grid gap-2">
          <h3 className="px-1 text-[13px] text-muted-foreground">{title}</h3>
          <TileGrid columns={4}>
            {options.map(({ id, patch, design }) => (
              <Tile
                key={id}
                label={wallpapers[id].name}
                selected={wallpaper === id}
                onSelect={() => update(patch)}
              >
                <DesignPreview design={design} width={220} label="" />
              </Tile>
            ))}
          </TileGrid>
        </section>
      ))}
      <SwitchField label="Use my colors" checked={mine} onChange={setMine} />
    </>
  )
}

export function WallpaperCard({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { wallpaper, depth, seed, zoom, gradient } = backdrop
  const { name, colorways } = wallpapers[wallpaper]
  const versions = useMemo(
    () => colorways.map((stops) => ({ stops, ...tileOf(wallpaper, stops) })),
    [wallpaper, colorways],
  )
  return (
    <Card
      id="wallpaper"
      title="Wallpaper"
      icon={Mountain}
      summary={name}
      action={
        <Tooltip label="New arrangement">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="New arrangement"
            onClick={() => {
              update({ seed: Math.round(Math.random() * 200) / 10 })
              playSound('toggle')
            }}
          >
            <Shuffle />
          </Button>
        </Tooltip>
      }
    >
      <TileGrid columns={3}>
        {versions.map(({ stops, design }, index) => (
          <Tile
            key={stops.join()}
            bare
            label={`${name}, version ${index + 1}`}
            selected={gradient.stops.join() === stops.join()}
            onSelect={() => update({ gradient: { ...gradient, stops } })}
          >
            <DesignPreview design={design} width={220} label="" />
          </Tile>
        ))}
      </TileGrid>
      <SliderField
        label="Light"
        value={depth}
        reset={60}
        unit="%"
        onChange={(next) => update({ depth: next }, 'depth')}
      />
      <SliderField
        label="Scale"
        value={zoom}
        min={50}
        max={300}
        reset={100}
        unit="%"
        onChange={(next) => update({ zoom: next }, 'zoom')}
      />
      <SliderField
        label="Variation"
        value={seed}
        min={0}
        max={20}
        step={0.05}
        onChange={(next) => update({ seed: next }, 'seed')}
      />
    </Card>
  )
}
