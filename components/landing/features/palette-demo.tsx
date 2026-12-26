'use client'

import { useEffect, useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Tile, TileGrid } from '@/components/fields'
import { subscribeAssets } from '@/lib/editor/assets'
import { createDesign, createImage, defaultBackdrop } from '@/lib/editor/create'
import { samples } from '@/lib/editor/samples'
import { backdropsFrom, imagePalette } from '@/lib/render/palette'

/** Backdrops mixed from the colors of the picture on top of them. */
export function PaletteDemo() {
  const [picked, setPicked] = useState(0)
  const [loaded, setLoaded] = useState(0)
  useEffect(() => subscribeAssets(() => setLoaded((count) => count + 1)), [])
  // biome-ignore lint/correctness/useExhaustiveDependencies: `loaded` reruns this once the picture has decoded.
  const palette = useMemo(() => {
    if (typeof window === 'undefined') return []
    return imagePalette(samples.swatches.asset)
  }, [loaded])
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
        name: 'Paint chips',
        width: 640,
        height: 560,
        backdrop: { ...defaultBackdrop, ...options[picked] },
        layers: [
          createImage({
            ...samples.swatches,
            id: 'chips',
            x: 320,
            y: 292,
            width: 520,
            radius: 0,
            shadow: 0,
          }),
        ],
      }),
    [options, picked],
  )
  return (
    <div className="grid gap-2.5">
      <div className="overflow-hidden rounded-[20px] shadow-panel">
        <DesignPreview
          design={design}
          width={720}
          label="Paint chips on a matching backdrop"
        />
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
