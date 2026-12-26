'use client'

import { useEffect, useRef, useState } from 'react'
import { subscribeAssets } from '@/lib/editor/assets'
import type { Design } from '@/lib/editor/types'
import { prepareDesign, renderDesign } from '@/lib/render'
import { paintSoon } from '@/lib/render/queue'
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
  /** The first picture can wait its turn. A change is shown at once. */
  const fresh = useRef(true)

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
    let cancel = () => {}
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
      fresh.current = false
      setPainted(true)
    }
    prepareDesign(design).then((next) => {
      if (!current) return
      ready = next
      if (fresh.current) cancel = paintSoon(draw)
      else draw()
    })
    const stop = subscribeAssets(draw)
    return () => {
      current = false
      cancel()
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
