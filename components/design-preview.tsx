'use client'

import { useEffect, useRef, useState } from 'react'
import { subscribeAssets } from '@/lib/editor/assets'
import type { Design } from '@/lib/editor/types'
import { assetsOf, prepareDesign, renderDesign } from '@/lib/render'
import { paintSoon } from '@/lib/render/queue'
import { cn } from '@/lib/utils'

type DesignPreviewProps = {
  design: Design
  /** Raster width in pixels until the size on screen is known. */
  width?: number
  /** Keeps `width` at any size, for prints that are scaled up on purpose. */
  fixed?: boolean
  /** More pixels than the screen shows, for a preview that turns in 3D. */
  detail?: number
  label?: string
  className?: string
}

/** Wide enough for any preview on a Retina screen. */
const largest = 2400

/**
 * One pixel drawn for each pixel shown, since scaling a canvas makes it soft.
 * A preview that covers a taller box is cropped, so it is drawn wider.
 */
function pixelsOf(
  canvas: HTMLCanvasElement,
  design: Design,
  base: number,
  detail: number,
) {
  const { clientWidth, clientHeight } = canvas
  if (!clientWidth) return base
  const covers = getComputedStyle(canvas).objectFit === 'cover'
  const tall = covers ? (clientHeight * design.width) / design.height : 0
  const shown = Math.max(clientWidth, tall) * window.devicePixelRatio * detail
  return Math.min(largest, Math.ceil(shown))
}

/** A picture of a design. It waits until it is near the screen to paint. */
export function DesignPreview({
  design,
  width: base = 640,
  fixed = false,
  detail = 1,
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
      // Early enough to be painted by the time it is scrolled to.
      { rootMargin: '600px' },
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
      const width = fixed ? base : pixelsOf(canvas.current, ready, base, detail)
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
    // Other pictures load all the time. Only its own are a reason to repaint.
    const own = assetsOf(design)
    const stop = subscribeAssets((id) => own.includes(id) && draw())
    let timer = 0
    const sizes = new ResizeObserver(() => {
      if (fixed || fresh.current) return
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        const element = canvas.current
        if (!element || !ready) return
        if (element.width !== pixelsOf(element, ready, base, detail)) draw()
      }, 140)
    })
    if (canvas.current) sizes.observe(canvas.current)
    return () => {
      current = false
      cancel()
      stop()
      clearTimeout(timer)
      sizes.disconnect()
    }
  }, [design, base, fixed, detail, visible])

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label ?? design.name}
      width={base}
      height={Math.round((base * design.height) / design.width)}
      className={cn(
        'block h-auto w-full bg-tile transition-[opacity,filter] duration-500 ease-out',
        !painted && 'opacity-0 blur-sm',
        className,
      )}
    />
  )
}
