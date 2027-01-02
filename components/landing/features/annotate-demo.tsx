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
import type { GalleryId } from '@/lib/editor/gallery'
import { samples } from '@/lib/editor/samples'
import type { Layer } from '@/lib/editor/types'
import { DemoPicture } from './demo-picture'

type Note = 'point' | 'count' | 'hide'

const pen = '#2440ff'

const picture = (
  sample: { asset: string; ratio: number },
  place: { x: number; y: number; width: number; radius: number },
) =>
  withFrame(createImage({ ...sample, ...place, id: 'picture', shadow: 46 }), {
    frame: 'glass',
    edge: 12,
  })

const step = (value: number, x: number, y: number) =>
  createStep({ id: `step-${value}`, value, x, y, width: 52, height: 52 })

const secret = (id: string, y: number, width: number) =>
  createRedact({
    id,
    x: 248 + width / 2,
    y,
    width,
    height: 30,
    amount: 11,
    radius: 7,
  })

/** Three photographs of ogimg, each with the kind of note it needs. */
const scenes: Record<
  Note,
  { wallpaper: GalleryId; label: string; layers: Layer[] }
> = {
  point: {
    wallpaper: 'peach-veil',
    label: 'A handwritten note with an arrow to the size of the exported file',
    layers: [
      picture(samples.uiExport, { x: 272, y: 268, width: 400, radius: 38 }),
      createScribble({
        id: 'ring',
        scribble: 'circle',
        x: 378,
        y: 303,
        width: 148,
        height: 62,
        strokeWidth: 5,
        color: pen,
      }),
      createScribble({
        id: 'arrow',
        scribble: 'bend',
        x: 502,
        y: 384,
        width: 150,
        height: 62,
        strokeWidth: 6,
        rotation: 74,
        flip: true,
        color: pen,
      }),
      createText({
        id: 'note',
        text: 'Sharp on any screen',
        font: 'dai-viet',
        weight: 400,
        tracking: -0.04,
        size: 48,
        rotation: -4,
        x: 92,
        y: 486,
        color: pen,
      }),
    ],
  },
  count: {
    wallpaper: 'ultra-step',
    label: 'Three numbers show the order: template, canvas, export',
    layers: [
      picture(samples.editor, { x: 320, y: 300, width: 560, radius: 24 }),
      step(1, 104, 336),
      step(2, 310, 306),
      step(3, 578, 86),
    ],
  },
  hide: {
    wallpaper: 'marigold-mesh',
    label: 'Two private addresses are pixelated',
    layers: [
      picture(samples.uiDetails, { x: 320, y: 300, width: 500, radius: 28 }),
      secret('image', 341, 240),
      secret('page', 389, 218),
    ],
  },
}

/** What notes are for: point at it, put it in order, or keep it private. */
export function AnnotateDemo() {
  const [note, setNote] = useState<Note>('point')
  const { wallpaper, label, layers } = scenes[note]
  const design = useMemo(
    () =>
      createDesign({
        id: `notes-${note}`,
        name: 'Notes on a screenshot',
        width: 640,
        height: 600,
        backdrop: { ...defaultBackdrop, kind: 'wallpaper', wallpaper },
        layers,
      }),
    [note, wallpaper, layers],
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
