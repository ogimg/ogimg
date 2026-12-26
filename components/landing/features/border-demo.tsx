'use client'

import { type PointerEvent, useMemo, useRef, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { SliderField } from '@/components/fields'
import { createDesign, createImage, defaultBackdrop } from '@/lib/editor/create'
import { withFrame } from '@/lib/editor/frames'
import { samples } from '@/lib/editor/samples'

const rest = { x: 6, y: -12 }

/** The glass border, over a picture that leans toward the pointer. */
export function BorderDemo() {
  const [edge, setEdge] = useState(18)
  const [tilt, setTilt] = useState(rest)
  const pending = useRef(0)
  const design = useMemo(() => {
    const picture = createImage({
      ...samples.editor,
      id: 'picture',
      x: 450,
      y: 370,
      width: 760,
      radius: 24,
      shadow: 56,
      frame: 'glass',
      edgeOpacity: 38,
      tiltX: tilt.x,
      tiltY: tilt.y,
    })
    return createDesign({
      name: 'Glass border',
      width: 720,
      height: 600,
      backdrop: {
        ...defaultBackdrop,
        kind: 'gradient',
        gradient: {
          type: 'linear',
          angle: 140,
          stops: ['#ffe9dd', '#ff9a68', '#f5511c'],
        },
        grain: 10,
      },
      layers: [withFrame(picture, { edge })],
    })
  }, [edge, tilt])

  function lean(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || pending.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    // One update per frame is all the canvas can show.
    pending.current = requestAnimationFrame(() => {
      pending.current = 0
      setTilt({ x: Math.round(-y * 30), y: Math.round(x * 40) })
    })
  }

  return (
    <div className="grid gap-2.5">
      <div
        onPointerMove={lean}
        onPointerLeave={() => setTilt(rest)}
        className="overflow-hidden rounded-[20px] shadow-panel"
      >
        <DesignPreview
          design={design}
          width={860}
          label="A picture in a glass border, tilted in 3D"
        />
      </div>
      <SliderField
        label="Border"
        value={edge}
        min={0}
        max={48}
        reset={18}
        unit=" px"
        onChange={setEdge}
      />
    </div>
  )
}
