'use client'

import { useEffect, useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Segmented } from '@/components/fields'
import { createDesign, createText, defaultBackdrop } from '@/lib/editor/create'
import { fontList, fontPairs } from '@/lib/editor/fonts'
import type { Design } from '@/lib/editor/types'
import { prepareDesign } from '@/lib/render'
import { own } from '../own'

const names = ['House', 'Journal', 'Bakery', 'Workshop', 'Lab'] as const
type Name = (typeof names)[number]

const looks: Record<Name, { paper: string; ink: string; size: number }> = {
  House: { paper: '#e9ecff', ink: '#0b0b0d', size: 84 },
  Journal: { paper: '#f6efe4', ink: '#2a1610', size: 104 },
  Bakery: { paper: '#ffd9c4', ink: '#5c1a0c', size: 86 },
  Workshop: { paper: '#ffd23f', ink: '#101014', size: 92 },
  Lab: { paper: '#0f1f1a', ink: '#c9f7d2', size: 82 },
}

const pairOf = (name: Name) =>
  fontPairs.find((pair) => pair.name === name) ?? fontPairs[0]

/** One headline in five of the pairs. A font loads when it is first shown. */
export function FontsDemo() {
  const [name, setName] = useState<Name>('House')
  const [design, setDesign] = useState<Design>()
  const pair = pairOf(name)
  const draft = useMemo(() => {
    const { title, body, weight } = pairOf(name)
    const { paper, ink, size } = looks[name]
    return createDesign({
      id: `pair-${name}`,
      name,
      width: 800,
      height: 640,
      backdrop: { ...defaultBackdrop, kind: 'solid', color: paper },
      layers: [
        createText({
          text: 'Open Graph\nimages worth\nclicking',
          font: title,
          weight,
          tracking: fontList[title].tracking,
          size,
          lineHeight: 0.98,
          x: 64,
          y: 300,
          color: ink,
        }),
        createText({
          text: own.domain,
          font: body,
          weight: 500,
          tracking: -0.01,
          size: 30,
          x: 64,
          y: 566,
          color: ink,
          opacity: 70,
        }),
      ],
    })
  }, [name])

  useEffect(() => {
    let current = true
    prepareDesign(draft).then((next) => current && setDesign(next))
    return () => {
      current = false
    }
  }, [draft])

  return (
    <div className="grid gap-2.5">
      <div className="relative aspect-[800/640] overflow-hidden rounded-[20px] bg-tile shadow-panel">
        {design && (
          <DesignPreview
            design={design}
            width={960}
            label={`A headline in ${fontList[pair.title].label} with ${fontList[pair.body].label}`}
          />
        )}
        <span className="absolute top-4 left-4 rounded-full bg-black/80 px-3 py-1.5 text-white text-xs">
          {fontList[pair.title].label} + {fontList[pair.body].label}
        </span>
      </div>
      <Segmented<Name>
        label="Font pair"
        value={name}
        options={names.map((value) => ({ value, label: value }))}
        onChange={setName}
      />
    </div>
  )
}
