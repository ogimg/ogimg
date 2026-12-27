'use client'

import { useEffect, useRef } from 'react'
import { subscribeAssets } from '@/lib/editor/assets'
import { renderDesign } from '@/lib/render'
import { useEditorStore } from '../context'

/** Keeps the raster sharp at any zoom without repainting the page's DOM. */
export function DesignCanvas({
  width,
  height,
  zoom,
}: {
  width: number
  height: number
  zoom: number
}) {
  const store = useEditorStore()
  const canvas = useRef<HTMLCanvasElement>(null)
  const scale = useRef(0)
  const redraw = useRef<() => void>(() => {})

  useEffect(() => {
    let frame = 0
    function draw() {
      frame = 0
      const ctx = canvas.current?.getContext('2d')
      if (!canvas.current || !ctx || !scale.current) return
      const { design, editing } = store.getState()
      const w = Math.round(design.width * scale.current)
      const h = Math.round(design.height * scale.current)
      if (canvas.current.width !== w || canvas.current.height !== h) {
        canvas.current.width = w
        canvas.current.height = h
      }
      renderDesign(ctx, design, { scale: scale.current, skip: editing })
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    redraw.current = schedule
    const stops = [
      store.subscribe((state, previous) => {
        if (
          state.design !== previous.design ||
          state.editing !== previous.editing
        )
          schedule()
      }),
      subscribeAssets(schedule),
    ]
    document.fonts.addEventListener('loadingdone', schedule)
    schedule()
    return () => {
      for (const stop of stops) stop()
      document.fonts.removeEventListener('loadingdone', schedule)
      cancelAnimationFrame(frame)
    }
  }, [store])

  useEffect(() => {
    if (!zoom) return
    const limit = 4096 / Math.max(width, height)
    const next = Math.min(
      limit,
      zoom * Math.min(2, window.devicePixelRatio || 1),
    )
    // While zooming, the browser scales the last raster. It sharpens after.
    const timer = setTimeout(
      () => {
        scale.current = next
        redraw.current()
      },
      scale.current ? 90 : 0,
    )
    return () => clearTimeout(timer)
  }, [zoom, width, height])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="block size-full rounded-[inherit]"
    />
  )
}
