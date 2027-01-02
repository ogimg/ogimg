'use client'

import { useEffect, useState } from 'react'
import { Segmented } from '@/components/fields'
import { createDesign, createText, defaultBackdrop } from '@/lib/editor/create'
import { fontList, fontPairs } from '@/lib/editor/fonts'
import type { Design } from '@/lib/editor/types'
import { prepareDesign } from '@/lib/render'
import { DemoPicture } from './demo-picture'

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

/** Centers the words from top to bottom, however tall the font sets them. */
function settle(design: Design): Design {
  const [title, body] = design.layers
  const gap = 30
  const top = (design.height - title.height - gap - body.height) / 2
  return {
    ...design,
    layers: [
      { ...title, y: top + title.height / 2 },
      { ...body, y: top + title.height + gap + body.height / 2 },
    ],
  }
}

const draftOf = (name: Name) => {
  const { title, body, weight } = pairOf(name)
  const { paper, ink, size } = looks[name]
  return createDesign({
    id: `pair-${name}`,
    name,
    width: 800,
    height: 690,
    backdrop: { ...defaultBackdrop, kind: 'solid', color: paper },
    layers: [
      createText({
        text: 'Open Graph\nimages worth\nclicking',
        font: title,
        weight,
        tracking: fontList[title].tracking,
        size,
        lineHeight: 0.98,
        x: 72,
        color: ink,
      }),
      createText({
        text: 'Paste a link and get a preview\nmade from your own site.',
        font: body,
        weight: 400,
        tracking: -0.01,
        lineHeight: 1.4,
        size: 32,
        x: 74,
        color: ink,
        opacity: 72,
      }),
    ],
  })
}

/** A headline and a line of text in five of the pairs. Fonts load on demand. */
export function FontsDemo() {
  const [name, setName] = useState<Name>('House')
  const [design, setDesign] = useState<Design>()
  const pair = pairOf(name)
  const label = `${fontList[pair.title].label} + ${fontList[pair.body].label}`

  useEffect(() => {
    let current = true
    prepareDesign(draftOf(name)).then(
      (next) => current && setDesign(settle(next)),
    )
    return () => {
      current = false
    }
  }, [name])

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="relative flex flex-1 flex-col">
        <DemoPicture
          design={design}
          label={`A headline and text in ${label}`}
          className="aspect-[800/690]"
          keepLeft
        />
        <span className="absolute top-4 left-4 rounded-full bg-black/80 px-3 py-1.5 text-white text-xs">
          {label}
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
