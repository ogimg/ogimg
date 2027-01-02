'use client'

import { useEffect, useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Tile, TileGrid } from '@/components/fields'
import { subscribeAssets } from '@/lib/editor/assets'
import { createDesign, createImage, defaultBackdrop } from '@/lib/editor/create'
import { withFrame } from '@/lib/editor/frames'
import { type GalleryId, gallery, galleryPath } from '@/lib/editor/gallery'
import { backdropsFrom, imagePalette } from '@/lib/render/palette'
import { playSound } from '@/lib/sound'

const photos: GalleryId[] = ['sea-glass', 'buttercup-air', 'poppy-drift']

/** Backdrops mixed from the colors of the picture on top of them. */
export function PaletteDemo() {
  const [photo, setPhoto] = useState(photos[0])
  const [picked, setPicked] = useState(0)
  const [loaded, setLoaded] = useState(0)
  useEffect(
    () =>
      subscribeAssets((id) => {
        if (id === galleryPath(photo)) setLoaded((count) => count + 1)
      }),
    [photo],
  )
  // biome-ignore lint/correctness/useExhaustiveDependencies: `loaded` reruns this once the picture has decoded.
  const palette = useMemo(() => {
    if (typeof window === 'undefined') return []
    return imagePalette(galleryPath(photo))
  }, [loaded, photo])
  const options = useMemo(() => backdropsFrom(palette, 0), [palette])
  const thumbs = useMemo(
    () =>
      options.map((backdrop, index) =>
        createDesign({
          id: `backdrop-${index}`,
          width: 480,
          height: 360,
          backdrop: { ...defaultBackdrop, ...backdrop },
        }),
      ),
    [options],
  )
  const design = useMemo(
    () =>
      createDesign({
        name: gallery[photo],
        width: 640,
        height: 560,
        backdrop: { ...defaultBackdrop, ...options[picked] },
        layers: [
          withFrame(
            createImage({
              id: 'photo',
              asset: galleryPath(photo),
              ratio: 4 / 3,
              x: 320,
              y: 226,
              width: 412,
              radius: 26,
              shadow: 52,
              rotation: -4,
            }),
            { frame: 'card', edge: 14 },
          ),
        ],
      }),
    [options, picked, photo],
  )
  return (
    <div className="grid gap-2.5">
      <div className="relative overflow-hidden rounded-[20px] shadow-panel">
        <DesignPreview
          design={design}
          width={960}
          label={`${gallery[photo]} on a backdrop in its colors`}
        />
        <fieldset className="absolute inset-x-0 bottom-3 mx-auto flex w-fit gap-1 rounded-full bg-panel p-1 shadow-float">
          <legend className="sr-only">Picture</legend>
          {photos.map((id) => (
            <button
              key={id}
              type="button"
              title={gallery[id]}
              aria-label={gallery[id]}
              aria-pressed={id === photo}
              onClick={() => {
                setPhoto(id)
                playSound('select')
              }}
              className="pressable size-8 rounded-full bg-center bg-cover outline-2 outline-transparent -outline-offset-2 transition-[outline-color] duration-200 aria-pressed:outline-ink"
              style={{ backgroundImage: `url(${galleryPath(id, true)})` }}
            />
          ))}
        </fieldset>
      </div>
      <TileGrid columns={5}>
        {thumbs.map((thumb, index) => (
          <Tile
            key={thumb.id}
            bare
            label={`Matched backdrop ${index + 1}`}
            selected={picked === index}
            onSelect={() => setPicked(index)}
          >
            <DesignPreview design={thumb} width={140} label="" />
          </Tile>
        ))}
      </TileGrid>
    </div>
  )
}
