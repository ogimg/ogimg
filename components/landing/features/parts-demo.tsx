'use client'

import { useEffect, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { createDesign, defaultBackdrop } from '@/lib/editor/create'
import { boundsToBox, scaleLayer, unionBounds } from '@/lib/editor/geometry'
import { parts, previewPart } from '@/lib/editor/parts'
import type { Backdrop, Design } from '@/lib/editor/types'
import { dressed } from '@/lib/editor/wallpapers'
import { playSound } from '@/lib/sound'
import { DemoPicture } from './demo-picture'

/** One of each kind, on a backdrop whose colors it takes on. */
const shelf: {
  id: string
  backdrop: Partial<Backdrop>
  left?: boolean
}[] = [
  { id: 'code', backdrop: { wallpaper: 'peach-veil' } },
  {
    id: 'stats',
    backdrop: dressed('blue-prism'),
  },
  {
    id: 'checklist',
    backdrop: { wallpaper: 'violet-fan' },
    left: true,
  },
  { id: 'chart', backdrop: { wallpaper: 'afterglow' } },
]

const homeOf = (backdrop: Partial<Backdrop>) =>
  createDesign({
    backdrop: { ...defaultBackdrop, kind: 'wallpaper', ...backdrop },
  })

/** Moves a part to the left margin, a little smaller and still halfway up. */
function toLeft(design: Design): Design {
  const box = boundsToBox(unionBounds(design.layers))
  const edge = { x: box.x - box.width / 2, y: box.y }
  return {
    ...design,
    layers: design.layers.map((layer) => {
      const small = scaleLayer(layer, edge, 0.82)
      return { ...small, x: small.x - edge.x + 48 }
    }),
  }
}

/** The editor's own components, built the way the editor builds them. */
export function PartsDemo() {
  const [index, setIndex] = useState(0)
  const [designs, setDesigns] = useState<Design[]>([])

  useEffect(() => {
    let current = true
    const built = shelf.flatMap(({ id, backdrop, left }) => {
      const part = parts.find((item) => item.id === id)
      if (!part) return []
      const design = previewPart(part, homeOf(backdrop), { height: 470 })
      return left ? design.then(toLeft) : design
    })
    Promise.all(built).then((next) => current && setDesigns(next))
    return () => {
      current = false
    }
  }, [])

  const design = designs[index]
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <DemoPicture
        design={design}
        label={`The ${design?.name ?? ''} component`}
        className="aspect-[480/470]"
        keepLeft={shelf[index].left}
      />
      <div className="grid grid-cols-4 gap-2.5">
        {shelf.map(({ id }, at) => (
          <button
            key={id}
            type="button"
            aria-label={`Show the ${designs[at]?.name ?? id} component`}
            aria-pressed={at === index}
            onClick={() => {
              setIndex(at)
              playSound('add')
            }}
            className="pressable aspect-[4/3] overflow-hidden rounded-[12px] bg-tile shadow-panel outline-2 outline-transparent outline-offset-2 transition-[outline-color] duration-200 hover:outline-ink/40 aria-pressed:outline-ink"
          >
            {designs[at] && (
              <DesignPreview design={designs[at]} width={240} label="" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
