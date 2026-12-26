'use client'

import { useEffect, useRef, useState } from 'react'
import { subscribeAssets } from '@/lib/editor/assets'
import type { Design } from '@/lib/editor/types'
import { prepareDesign, renderDesign } from '@/lib/render'
import { cn } from '@/lib/utils'

type DesignPreviewProps = {
  design: Design
  /** Raster width in pixels. Defaults to twice a typical thumbnail. */
  width?: number
  label?: string
  className?: string
}

/** A picture of a design. It waits until it is near the screen to paint. */
export function DesignPreview({
  design,
  width = 640,
  label,
  className,
}: DesignPreviewProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(false)
  const [painted, setPainted] = useState(false)

  useEffect(() => {
    if (!canvas.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setVisible(true)
        observer.disconnect()
      },
      { rootMargin: '300px' },
    )
    observer.observe(canvas.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    let current = true
    let ready: Design | null = null
    function draw() {
      const ctx = canvas.current?.getContext('2d')
      if (!current || !ready || !canvas.current || !ctx) return
      const scale = width / ready.width
      const height = Math.round(ready.height * scale)
      if (canvas.current.width !== width || canvas.current.height !== height) {
        canvas.current.width = width
        canvas.current.height = height
      }
      renderDesign(ctx, ready, { scale })
      setPainted(true)
    }
    prepareDesign(design).then((next) => {
      ready = next
      draw()
    })
    const stop = subscribeAssets(draw)
    return () => {
      current = false
      stop()
    }
  }, [design, width, visible])

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label ?? design.name}
      width={width}
      height={Math.round((width * design.height) / design.width)}
      className={cn(
        'block h-auto w-full bg-tile transition-[opacity,filter] duration-500 ease-out',
        !painted && 'opacity-0 blur-sm',
        className,
      )}
    />
  )
}
