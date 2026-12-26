'use client'

import { type PointerEvent, useMemo, useRef, useState } from 'react'
import { SliderField } from '@/components/fields'
import { createDesign, createImage, defaultBackdrop } from '@/lib/editor/create'
import { withFrame } from '@/lib/editor/frames'
import { samples } from '@/lib/editor/samples'
import { dressed, wallpapers } from '@/lib/editor/wallpapers'
import { DemoPicture } from './demo-picture'

const rest = { x: 5, y: -10 }

/** Petals have edges, so the glass has something to show through. */
const backdrop = {
  ...defaultBackdrop,
  kind: 'wallpaper' as const,
  ...dressed('bloom', wallpapers.bloom.colorways[2]),
}

/** The glass border, on a cover that leans toward the pointer. */
export function BorderDemo() {
  const [edge, setEdge] = useState(26)
  const [solid, setSolid] = useState(38)
  const [tilt, setTilt] = useState(rest)
  const pending = useRef(0)
  const design = useMemo(() => {
    const picture = createImage({
      ...samples.cover,
      id: 'picture',
      x: 360,
      y: 390,
      width: 560,
      radius: 26,
      shadow: 60,
      frame: 'glass',
      edgeOpacity: solid,
      tiltX: tilt.x,
      tiltY: tilt.y,
    })
    return createDesign({
      name: 'Glass border',
      width: 720,
      height: 780,
      backdrop,
      layers: [withFrame(picture, { edge })],
    })
  }, [edge, solid, tilt])

  function lean(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || pending.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    // One update per frame is all the canvas can show.
    pending.current = requestAnimationFrame(() => {
      pending.current = 0
      setTilt({ x: Math.round(-y * 26), y: Math.round(x * 34) })
    })
  }

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div
        onPointerMove={lean}
        onPointerLeave={() => setTilt(rest)}
        className="flex flex-1 flex-col"
      >
        <DemoPicture
          design={design}
          label="A cover in a glass border, tilted in 3D"
          className="aspect-[6/5]"
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <SliderField
          label="Width"
          value={edge}
          min={0}
          max={56}
          reset={26}
          unit=" px"
          onChange={setEdge}
        />
        <SliderField
          label="Strength"
          value={solid}
          reset={38}
          unit="%"
          onChange={setSolid}
        />
      </div>
    </div>
  )
}
