'use client'

import { Lock, LockOpen, Mountain, RotateCcw, Shuffle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { DesignPreview } from '@/components/design-preview'
import {
  Card,
  Row,
  Segmented,
  SliderField,
  SwitchField,
  Tile,
  TileGrid,
} from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { assetFailed, loadAssets } from '@/lib/editor/assets'
import {
  type GalleryId,
  gallery,
  galleryGroups,
  galleryPath,
  isGallery,
} from '@/lib/editor/gallery'
import { isStudio, shuffleStudio, studioIds } from '@/lib/editor/studio'
import type { Backdrop, WallpaperId } from '@/lib/editor/types'
import { craftIds, dressed, litIds, wallpapers } from '@/lib/editor/wallpapers'
import { useEditor, useEditorStore } from '../../context'
import { useTaste } from '../../taste'
import { useCommands } from '../../use-commands'
import { MixButtons } from './mix-cards'
import { PictureFields } from './photo-cards'
import { StudioControls } from './studio-controls'
import { thumb } from './thumb'
import { WallpaperStyle } from './wallpaper-style'

const tileOf = (id: WallpaperId, stops?: string[]) => {
  const patch = dressed(id, stops)
  return {
    patch,
    design: thumb(
      { kind: 'wallpaper', ...patch },
      { width: 1200, height: 630 },
    ),
  }
}

const sets: { title: string; ids: WallpaperId[] }[] = [
  { title: 'Rendered', ids: litIds },
  { title: 'Handmade', ids: craftIds },
]

const shelves = ['Studio', 'Gallery', 'Classic'] as const
const shelfOptions = shelves.map((value) => ({ value, label: value }))
export const shelfOf = (id: Backdrop['wallpaper']) =>
  isGallery(id) ? 'Gallery' : isStudio(id) ? 'Studio' : 'Classic'

function Gallery({ backdrop }: { backdrop: Backdrop }) {
  const store = useEditorStore()
  const [pending, setPending] = useState<GalleryId>()
  useEffect(() => {
    if (!pending) return
    let current = true
    const path = galleryPath(pending)
    const before = store.getState().design.backdrop
    // Sample text contrast only once the full image is ready. Discard loads
    // superseded by a later click, an undo, or a different backdrop.
    loadAssets([path]).then(() => {
      if (!current) return
      setPending(undefined)
      const { design, updateBackdrop } = store.getState()
      if (design.backdrop !== before) return
      if (assetFailed(path))
        return toast.error('Could not load this wallpaper.')
      updateBackdrop({
        wallpaper: pending,
        ...(!isGallery(before.wallpaper) && {
          blur: 0,
          clear: 'none' as const,
        }),
      })
    })
    return () => {
      current = false
    }
  }, [pending, store])
  return (
    <>
      {isGallery(backdrop.wallpaper) && <PictureFields backdrop={backdrop} />}
      {galleryGroups.map(({ title, ids }) => (
        <section key={title} aria-label={title} className="grid gap-2">
          <h3 className="px-1 text-[13px] text-muted-foreground">{title}</h3>
          <TileGrid columns={2}>
            {ids.map((id) => (
              <Tile
                wide
                key={id}
                label={gallery[id]}
                className={pending === id ? 'opacity-60' : undefined}
                selected={backdrop.wallpaper === id}
                onSelect={() => setPending(id)}
              >
                <span
                  className="size-full bg-cover bg-center"
                  style={{ backgroundImage: `url(${galleryPath(id, true)})` }}
                />
              </Tile>
            ))}
          </TileGrid>
        </section>
      ))}
    </>
  )
}

export function WallpaperPicker({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const [mine, setMine] = useState(false)
  const commands = useCommands()
  const { keepColors, keepSurface } = useTaste()
  const { wallpaper, gradient } = backdrop
  const [shelf, setShelf] = useState<(typeof shelves)[number]>(
    shelfOf(wallpaper),
  )
  const own = (shelf === 'Studio' ? keepColors : mine)
    ? gradient.stops.join()
    : ''
  const presets = useMemo(
    () =>
      studioIds.map((id) => ({
        id,
        ...tileOf(id, own ? own.split(',') : undefined),
      })),
    [own],
  )
  return (
    <>
      <Segmented
        label="Wallpaper collection"
        options={shelfOptions}
        value={shelf}
        onChange={setShelf}
      />
      <WallpaperStyle backdrop={backdrop} />
      {shelf === 'Gallery' ? (
        <Gallery backdrop={backdrop} />
      ) : (
        <>
          {shelf === 'Studio' ? (
            <>
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => {
                    if (isStudio(wallpaper)) return commands.mixBackdrop('all')
                    update({
                      wallpaper: 'first-light',
                      ...shuffleStudio(gradient, keepColors),
                    })
                  }}
                >
                  <Shuffle />
                  Shuffle gradient
                </Button>
                {isStudio(wallpaper) && (
                  <Tooltip label="Reset gradient">
                    <Button
                      variant="tile"
                      size="icon"
                      aria-label="Reset gradient"
                      onClick={() => update(dressed(wallpaper))}
                    >
                      <RotateCcw />
                    </Button>
                  </Tooltip>
                )}
              </div>
              <TileGrid columns={2}>
                {presets.map(({ id, patch, design }) => (
                  <Tile
                    wide
                    key={id}
                    label={wallpapers[id].name}
                    selected={
                      id === wallpaper &&
                      patch.seed === backdrop.seed &&
                      patch.gradient.stops.join() === gradient.stops.join() &&
                      JSON.stringify(patch.studio) ===
                        JSON.stringify(backdrop.studio)
                    }
                    onSelect={() => update(patch)}
                  >
                    <DesignPreview design={design} width={480} fixed label="" />
                  </Tile>
                ))}
              </TileGrid>
            </>
          ) : (
            <ClassicPicker own={own} wallpaper={wallpaper} />
          )}
          {shelf === 'Classic' ? (
            <SwitchField
              label="Use my colors"
              checked={mine}
              onChange={setMine}
            />
          ) : (
            isStudio(wallpaper) && (
              <Row>
                <Button
                  variant="tile"
                  size="sm"
                  className="h-10 px-1 aria-pressed:text-ink"
                  aria-pressed={!!keepColors}
                  onClick={() => useTaste.setState({ keepColors: !keepColors })}
                >
                  {keepColors ? <Lock /> : <LockOpen />} Keep colors
                </Button>
                <Button
                  variant="tile"
                  size="sm"
                  className="h-10 px-1 aria-pressed:text-ink"
                  aria-pressed={!!keepSurface}
                  onClick={() =>
                    useTaste.setState({ keepSurface: !keepSurface })
                  }
                >
                  {keepSurface ? <Lock /> : <LockOpen />} Keep surface
                </Button>
              </Row>
            )
          )}
          {shelf === 'Studio' && isStudio(wallpaper) && (
            <StudioControls id={wallpaper} backdrop={backdrop} />
          )}
        </>
      )}
    </>
  )
}

function ClassicPicker({
  own,
  wallpaper,
}: {
  own: string
  wallpaper: Backdrop['wallpaper']
}) {
  const update = useEditor((state) => state.updateBackdrop)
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
      {shelfOf(wallpaper) === 'Classic' && <MixButtons />}
      {groups.map(({ title, options }) => (
        <section key={title} aria-label={title} className="grid gap-2">
          <h3 className="px-1 text-[13px] text-muted-foreground">{title}</h3>
          <TileGrid columns={2}>
            {options.map(({ id, patch, design }) => (
              <Tile
                wide
                key={id}
                label={wallpapers[id].name}
                selected={wallpaper === id}
                onSelect={() => update(patch)}
              >
                <DesignPreview design={design} width={480} fixed label="" />
              </Tile>
            ))}
          </TileGrid>
        </section>
      ))}
    </>
  )
}

export function WallpaperCard({
  backdrop,
  wallpaper,
}: {
  backdrop: Backdrop
  wallpaper: WallpaperId
}) {
  const update = useEditor((state) => state.updateBackdrop)
  const { depth, seed, zoom, gradient } = backdrop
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
            onClick={() =>
              update({ seed: Math.round(Math.random() * 200) / 10 })
            }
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
            wide
            bare
            label={`${name}, version ${index + 1}`}
            selected={gradient.stops.join() === stops.join()}
            onSelect={() => update({ gradient: { ...gradient, stops } })}
          >
            <DesignPreview design={design} width={360} fixed label="" />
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
