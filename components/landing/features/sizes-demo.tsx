'use client'

import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Segmented } from '@/components/fields'
import { resizeDesign } from '@/lib/editor/create'
import { canvasSizes } from '@/lib/editor/sizes'
import { ownCover } from '../own-covers'

const shown = ['og', 'banner', 'square', 'story'] as const
type Shown = (typeof shown)[number]

const labels: Record<Shown, string> = {
  og: 'Link',
  banner: 'Header',
  square: 'Square',
  story: 'Story',
}

/** The same layers, moved to four different canvases. */
export function SizesDemo() {
  const [id, setId] = useState<Shown>('og')
  const design = useMemo(() => {
    const { width, height } =
      canvasSizes.find((size) => size.id === id) ?? canvasSizes[0]
    return resizeDesign(ownCover, { width, height })
  }, [id])
  const ratio = design.width / design.height
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="grid aspect-[640/560] flex-1 place-items-center lg:aspect-auto rounded-[20px] bg-tile p-5">
        <div
          className="overflow-hidden rounded-[12px] shadow-float transition-[width] duration-400 ease-out"
          style={{ width: `${Math.min(100, ratio * 84)}%` }}
        >
          <DesignPreview
            key={id}
            design={design}
            width={ratio >= 1 ? 640 : 360}
            label={`One design at ${design.width} by ${design.height}`}
          />
        </div>
      </div>
      <Segmented<Shown>
        label="Canvas"
        value={id}
        options={shown.map((value) => ({ value, label: labels[value] }))}
        onChange={setId}
      />
    </div>
  )
}
