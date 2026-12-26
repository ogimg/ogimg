'use client'

import { useEffect, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Segmented } from '@/components/fields'
import { createDesign, defaultBackdrop } from '@/lib/editor/create'
import { parts, previewPart } from '@/lib/editor/parts'
import type { Design } from '@/lib/editor/types'

/** The same component picks up the colors of whatever it is dropped on. */
const homes = {
  review: ['#e9edff', '#b9c6ff', '#ffe0d2', '#f6f2ff'],
  code: ['#ffd9c2', '#ff9a68', '#e8437a', '#ffc58a'],
  price: ['#101a33', '#1c4a7a', '#0c0f24', '#2f8f9f'],
  chat: ['#eaf7dc', '#a9dba0', '#fdf3c4', '#dff1e6'],
}

type Shown = keyof typeof homes

const options: { value: Shown; label: string }[] = [
  { value: 'review', label: 'Review' },
  { value: 'code', label: 'Code' },
  { value: 'price', label: 'Price' },
  { value: 'chat', label: 'Chat' },
]

const homeOf = (id: Shown) =>
  createDesign({
    backdrop: {
      ...defaultBackdrop,
      kind: 'gradient',
      gradient: { type: 'mesh', angle: 135, stops: homes[id] },
      grain: 10,
    },
  })

export function PartsDemo() {
  const [id, setId] = useState<Shown>('review')
  const [design, setDesign] = useState<Design | null>(null)

  useEffect(() => {
    const part = parts.find((item) => item.id === id)
    if (!part) return
    let current = true
    previewPart(part, homeOf(id)).then((next) => current && setDesign(next))
    return () => {
      current = false
    }
  }, [id])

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
      <Segmented
        label="Component"
        value={id}
        options={options}
        onChange={setId}
      />
    </div>
  )
}
