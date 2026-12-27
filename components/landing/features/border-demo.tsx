'use client'

import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { SliderField } from '@/components/fields'
import { useLean } from '@/components/motion/use-lean'
import { createDesign, createImage, defaultBackdrop } from '@/lib/editor/create'
import { withFrame } from '@/lib/editor/frames'
import { tuned } from '@/lib/editor/gradient'
import { samples } from '@/lib/editor/samples'
import { dressed, wallpapers } from '@/lib/editor/wallpapers'
import { DemoPicture } from './demo-picture'

const size = { width: 720, height: 780 }
const rest = { x: 5, y: -10 }
const reach = { x: 14, y: 18 }

/** Petals have edges, so the glass has something to show through. */
const petals = dressed('bloom', wallpapers.bloom.colorways[2])
const paper = createDesign({
  ...size,
  name: 'Petals in pixels',
  backdrop: {
    ...defaultBackdrop,
    kind: 'wallpaper',
    ...petals,
    gradient: tuned(petals.gradient, 'pixels', 30),
  },
})

/**
 * The glass border, on a cover that leans toward the pointer. The backdrop and
 * the cover are two pictures, so leaning does not paint either of them again.
 */
export function BorderDemo() {
  const [edge, setEdge] = useState(26)
  const [solid, setSolid] = useState(38)
  const { ref, style, events } = useLean<HTMLDivElement>({ rest, reach })
  const cover = useMemo(() => {
    const picture = createImage({
      ...samples.cover,
      id: 'picture',
      x: 360,
      y: 390,
      width: 580,
      radius: 26,
      shadow: 60,
      frame: 'glass',
      edgeOpacity: solid,
    })
    return createDesign({
      ...size,
      name: 'Glass border',
      backdrop: { ...defaultBackdrop, kind: 'none' },
      layers: [withFrame(picture, { edge })],
    })
  }, [edge, solid])

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div {...events} className="flex flex-1 flex-col">
        <DemoPicture
          design={paper}
          label="Petals in large orange pixels"
          className="aspect-[6/5]"
        >
          <div
            ref={ref}
            style={style}
            className="absolute inset-0 will-change-transform"
          >
            <DesignPreview
              design={cover}
              detail={1.5}
              label="A white cover in a glass border, tilted in 3D"
              className="size-full bg-transparent object-cover"
            />
          </div>
        </DemoPicture>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <SliderField
          label="Width"
          value={edge}
          min={0}
          max={56}
          reset={26}
          unit=" px"
          onChange={setEdge}
        />
        <SliderField
          label="Strength"
          value={solid}
          reset={38}
          unit="%"
          onChange={setSolid}
        />
      </div>
    </div>
  )
}
