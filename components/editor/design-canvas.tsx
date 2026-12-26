'use client'

import { useEffect, useRef, useState } from 'react'
import { renderDesign } from '@/lib/editor/render'
import type { Design } from '@/lib/editor/types'

export function DesignCanvas({
  design,
  className,
  scale = 1,
}: {
  design: Design
  className?: string
  scale?: number
}) {
  const target = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let active = true
    const frame = requestAnimationFrame(() => {
      renderDesign(design, scale)
        .then((result) => {
          const canvas = target.current
          if (!active || !canvas) return
          canvas.width = result.width
          canvas.height = result.height
          canvas.getContext('2d')?.drawImage(result, 0, 0)
          setError(false)
        })
        .catch(() => {
          if (active) setError(true)
        })
    })
    return () => {
      active = false
      cancelAnimationFrame(frame)
    }
  }, [design, scale])

  return (
    <>
      <canvas
        ref={target}
        width={Math.round(design.width * scale)}
        height={Math.round(design.height * scale)}
        className={className}
        aria-label={design.title || 'Image preview'}
      />
      {error && (
        <span role="alert">
          Couldn’t render the image. Try another background.
        </span>
      )}
    </>
  )
}
