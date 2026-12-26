'use client'

import { useEffect, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { createDesign, defaultBackdrop } from '@/lib/editor/create'
import { parts, previewPart } from '@/lib/editor/parts'
import type { Design } from '@/lib/editor/types'
import { dressed } from '@/lib/editor/wallpapers'
import { playSound } from '@/lib/sound'

/** One of each kind, on a backdrop whose colors it takes on. */
const shelf = [
  { id: 'code', backdrop: dressed('haze') },
  {
    id: 'stats',
    backdrop: dressed('dunes', ['#dbe7ff', '#b3c8f7', '#7d97dd']),
  },
  {
    id: 'checklist',
    backdrop: dressed('slats', ['#fff3e6', '#ffc79c', '#ff8a5c']),
  },
  { id: 'chart', backdrop: dressed('aurora') },
]

const homeOf = (backdrop: ReturnType<typeof dressed>) =>
  createDesign({
    backdrop: { ...defaultBackdrop, kind: 'wallpaper', ...backdrop },
  })

/** The editor's own components, built the way the editor builds them. */
export function PartsDemo() {
  const [index, setIndex] = useState(0)
  const [designs, setDesigns] = useState<Design[]>([])

  useEffect(() => {
    let current = true
    const built = shelf.flatMap(({ id, backdrop }) => {
      const part = parts.find((item) => item.id === id)
      return part ? previewPart(part, homeOf(backdrop)) : []
    })
    Promise.all(built).then((next) => current && setDesigns(next))
    return () => {
      current = false
    }
  }, [])

  const design = designs[index]
  return (
    <div className="grid gap-2.5">
      <div className="aspect-[4/3] overflow-hidden rounded-[20px] bg-tile shadow-panel">
        {design && (
          <DesignPreview
            design={design}
            width={960}
            label={`The ${design.name} component`}
          />
        )}
      </div>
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
