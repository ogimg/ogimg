'use client'

import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Segmented } from '@/components/fields'
import {
  createDesign,
  createImage,
  createRedact,
  createShape,
  createStep,
  createText,
  defaultBackdrop,
} from '@/lib/editor/create'
import { withFrame } from '@/lib/editor/frames'
import { samples } from '@/lib/editor/samples'
import type { Layer } from '@/lib/editor/types'

type Note = 'point' | 'count' | 'hide'

const step = (value: number, x: number, y: number) =>
  createStep({ id: `step-${value}`, value, x, y, width: 58, height: 58 })

/** Placed by eye on the picture of the editor. */
const notes: Record<Note, Layer[]> = {
  point: [
    createShape({
      id: 'arrow',
      shape: 'arrow',
      x: 330,
      y: 398,
      width: 130,
      height: 9,
      strokeWidth: 9,
      rotation: -140,
      stroke: '#f5411c',
    }),
    createText({
      id: 'note',
      text: 'Bigger type',
      font: 'caveat',
      weight: 700,
      tracking: 0,
      size: 58,
      x: 338,
      y: 470,
      color: '#f5411c',
      fill: '#ffffff',
    }),
  ],
  count: [step(1, 92, 196), step(2, 366, 232), step(3, 574, 330)],
  hide: [
    createRedact({
      id: 'pixels',
      x: 258,
      y: 338,
      width: 176,
      height: 82,
      amount: 16,
      radius: 10,
    }),
    createRedact({
      id: 'blur',
      mode: 'blur',
      x: 88,
      y: 330,
      width: 136,
      height: 340,
      amount: 14,
      radius: 14,
    }),
  ],
}

/** Arrows, numbers and redaction, on the same picture. */
export function AnnotateDemo() {
  const [note, setNote] = useState<Note>('point')
  const design = useMemo(() => {
    const picture = createImage({
      ...samples.editor,
      id: 'editor',
      x: 370,
      y: 292,
      width: 700,
      radius: 22,
      shadow: 40,
      frame: 'glass',
      edge: 12,
    })
    return createDesign({
      name: 'Notes on a picture',
      width: 640,
      height: 560,
      backdrop: {
        ...defaultBackdrop,
        kind: 'solid',
        color: '#dfe4ff',
        pattern: 'dots',
        patternColor: '#2440ff',
        patternOpacity: 26,
        patternSize: 24,
      },
      layers: [withFrame(picture, {}), ...notes[note]],
    })
  }, [note])
  return (
    <div className="grid gap-2.5">
      <div className="overflow-hidden rounded-[20px] shadow-panel">
        <DesignPreview
          design={design}
          width={720}
          label="A picture with notes on top"
        />
      </div>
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
