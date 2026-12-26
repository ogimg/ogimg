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

const notes: Record<Note, Layer[]> = {
  point: [
    createShape({
      id: 'arrow',
      shape: 'arrow',
      x: 300,
      y: 366,
      width: 150,
      height: 9,
      strokeWidth: 9,
      rotation: -128,
      stroke: '#f5411c',
    }),
    createText({
      id: 'note',
      text: 'Bigger type',
      font: 'caveat',
      weight: 700,
      tracking: 0,
      size: 56,
      x: 316,
      y: 432,
      color: '#f5411c',
      fill: '#ffffff',
    }),
  ],
  count: [
    createStep({ id: 'one', value: 1, x: 118, y: 150, width: 62, height: 62 }),
    createStep({ id: 'two', value: 2, x: 372, y: 128, width: 62, height: 62 }),
    createStep({
      id: 'three',
      value: 3,
      x: 540,
      y: 330,
      width: 62,
      height: 62,
    }),
  ],
  hide: [
    createRedact({
      id: 'pixels',
      x: 170,
      y: 200,
      width: 210,
      height: 190,
      amount: 20,
      radius: 14,
    }),
    createRedact({
      id: 'blur',
      mode: 'blur',
      x: 486,
      y: 400,
      width: 240,
      height: 110,
      amount: 18,
      radius: 14,
    }),
  ],
}

/** Arrows, numbers and redaction, on the same picture. */
export function AnnotateDemo() {
  const [note, setNote] = useState<Note>('point')
  const design = useMemo(() => {
    const picture = createImage({
      ...samples.board,
      id: 'board',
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
