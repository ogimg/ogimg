'use client'

import { useMemo, useState } from 'react'
import { Segmented } from '@/components/fields'
import {
  createDesign,
  createImage,
  createRedact,
  createScribble,
  createStep,
  createText,
  defaultBackdrop,
} from '@/lib/editor/create'
import { withFrame } from '@/lib/editor/frames'
import { samples } from '@/lib/editor/samples'
import type { Layer } from '@/lib/editor/types'
import { DemoPicture } from './demo-picture'

type Note = 'point' | 'count' | 'hide'

const picture = (
  sample: { asset: string; ratio: number },
  width: number,
  y = 300,
) =>
  withFrame(
    createImage({
      ...sample,
      id: 'picture',
      x: 320,
      y,
      width,
      radius: 20,
      shadow: 40,
    }),
    { frame: 'glass', edge: 12 },
  )

const step = (value: number, x: number, y: number) =>
  createStep({ id: `step-${value}`, value, x, y, width: 54, height: 54 })

const secret = (id: string, y: number) =>
  createRedact({
    id,
    x: 268,
    y,
    width: 316,
    height: 38,
    amount: 13,
    radius: 8,
  })

/** Three screenshots of ogimg, each with the kind of note it needs. */
const scenes: Record<
  Note,
  { color: string; ink: string; label: string; layers: Layer[] }
> = {
  point: {
    color: '#ffe3d6',
    ink: '#f5411c',
    label: 'A handwritten note with an arrow to a setting in the export menu',
    layers: [
      picture(samples.uiExport, 500, 256),
      createScribble({
        id: 'arrow',
        scribble: 'bend',
        x: 312,
        y: 350,
        width: 205,
        height: 90,
        strokeWidth: 7,
        rotation: -90,
        color: '#c8300f',
      }),
      createText({
        id: 'note',
        text: 'Pick 2× for sharp text',
        font: 'dai-viet',
        weight: 400,
        tracking: -0.04,
        size: 48,
        rotation: -4,
        x: 62,
        y: 484,
        color: '#c8300f',
      }),
    ],
  },
  count: {
    color: '#dfe4ff',
    ink: '#2440ff',
    label: 'Three numbers show the order: template, canvas, export',
    layers: [
      picture(samples.editor, 584),
      step(1, 84, 226),
      step(2, 312, 226),
      step(3, 540, 134),
    ],
  },
  hide: {
    color: '#dcefe2',
    ink: '#0b8a4b',
    label: 'Two private addresses are pixelated',
    layers: [
      picture(samples.uiDetails, 500),
      secret('page', 363),
      secret('image', 468),
    ],
  },
}

/** What notes are for: point at it, put it in order, or keep it private. */
export function AnnotateDemo() {
  const [note, setNote] = useState<Note>('point')
  const { color, ink, label, layers } = scenes[note]
  const design = useMemo(
    () =>
      createDesign({
        id: `notes-${note}`,
        name: 'Notes on a screenshot',
        width: 640,
        height: 600,
        backdrop: {
          ...defaultBackdrop,
          kind: 'solid',
          color,
          pattern: 'dots',
          patternColor: ink,
          patternOpacity: 24,
          patternSize: 24,
        },
        layers,
      }),
    [note, color, ink, layers],
  )
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <DemoPicture design={design} label={label} className="aspect-[640/600]" />
      <Segmented<Note>
        label="Note"
        value={note}
        options={[
          { value: 'point', label: 'Point' },
          { value: 'count', label: 'Number' },
          { value: 'hide', label: 'Hide' },
        ]}
        onChange={setNote}
      />
    </div>
  )
}
