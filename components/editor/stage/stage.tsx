'use client'

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react'
import { boundsToBox, unionBounds } from '@/lib/editor/geometry'
import { pickedBy } from '@/lib/editor/groups'
import type { Box, Tool } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { useEditor, useView, useViewStore } from '../context'
import { DesignCanvas } from './design-canvas'
import { GradientPoints } from './gradient-points'
import { Overlay } from './overlay'
import { TextEditor } from './text-editor'
import { useStageGestures } from './use-stage-gestures'

const cursors: Record<Tool, string> = {
  select: 'cursor-default',
  hand: 'cursor-grab active:cursor-grabbing',
  text: 'cursor-text',
  rect: 'cursor-crosshair',
  ellipse: 'cursor-crosshair',
  line: 'cursor-crosshair',
  arrow: 'cursor-crosshair',
  pen: 'cursor-crosshair',
  highlighter: 'cursor-crosshair',
  step: 'cursor-copy',
  redact: 'cursor-crosshair',
}

type StageProps = {
  /** Space kept clear around a fitted artboard, in CSS pixels. */
  inset?: { x: number; top: number; bottom: number }
  /** A stage inside a page. It keeps the scroll wheel for the page. */
  embedded?: boolean
  className?: string
  /** Drawn on the artboard itself, for guides that are never exported. */
  board?: ReactNode
  children?: ReactNode
}

export function Stage({
  inset = { x: 0, top: 0, bottom: 0 },
  embedded = false,
  className,
  board,
  children,
}: StageProps) {
  const view = useViewStore()
  const viewport = useRef<HTMLDivElement>(null)
  const spaceHeld = useRef(false)
  const { width, height } = useEditor((state) => state.design)
  const layers = useEditor((state) => state.design.layers)
  const selection = useEditor((state) => state.selection)
  const editing = useEditor((state) => state.editing)
  const tool = useEditor((state) => state.tool)
  const empty = useEditor((state) => state.design.backdrop.kind === 'none')
  const zoom = useView((state) => state.zoom)
  const x = useView((state) => state.x)
  const y = useView((state) => state.y)
  const { feedback, hovered, handlers } = useStageGestures(viewport, spaceHeld)

  /** What a press would pick, unless it is selected already. */
  const outlined = useMemo(() => {
    const hit = layers.find((layer) => layer.id === hovered)
    if (!hit || selection.includes(hit.id)) return null
    const ids = new Set(pickedBy(hit, layers, selection))
    if (ids.size === 1) return hit
    return boundsToBox(unionBounds(layers.filter(({ id }) => ids.has(id))))
  }, [hovered, layers, selection])

  useLayoutEffect(() => {
    const element = viewport.current
    if (!element) return
    const update = () => {
      const { clientWidth, clientHeight } = element
      if (!clientWidth || !clientHeight) return
      view.getState().setRoom({
        width: clientWidth - inset.x * 2,
        height: clientHeight - inset.top - inset.bottom,
        offset: (inset.top - inset.bottom) / 2,
        board: { width, height },
      })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [view, width, height, inset.x, inset.top, inset.bottom])

  useEffect(() => {
    const element = viewport.current
    if (!element || embedded) return
    // React attaches passive wheel listeners, which cannot stop page zoom.
    function onWheel(event: WheelEvent) {
      event.preventDefault()
      const rect = element?.getBoundingClientRect()
      if (!rect) return
      if (event.ctrlKey || event.metaKey) {
        const { zoom: current, zoomTo } = view.getState()
        zoomTo(current * Math.exp(-event.deltaY * 0.01), {
          x: event.clientX - rect.left - rect.width / 2,
          y: event.clientY - rect.top - rect.height / 2,
        })
      } else {
        view.getState().pan(-event.deltaX, -event.deltaY)
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.code !== 'Space') return
      const target = event.target as HTMLElement
      if (target.matches('input, textarea, button, [role="slider"]')) return
      event.preventDefault()
      spaceHeld.current = event.type === 'keydown' && !view.getState().locked
      element?.toggleAttribute('data-panning', spaceHeld.current)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    return () => {
      element.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
    }
  }, [embedded, view])

  /** Positions an element over a box that is measured in canvas pixels. */
  const place = (box: Box): CSSProperties => ({
    left: `calc(50% + ${x + (box.x - box.width / 2 - width / 2) * zoom}px)`,
    top: `calc(50% + ${y + (box.y - box.height / 2 - height / 2) * zoom}px)`,
    width: `${box.width * zoom}px`,
    height: `${box.height * zoom}px`,
    transform: box.rotation ? `rotate(${box.rotation}deg)` : undefined,
  })

  const ids = new Set(selection)
  const selected = layers.filter((layer) => ids.has(layer.id) && !layer.hidden)
  const active = layers.find((layer) => layer.id === editing)

  return (
    <div
      ref={viewport}
      data-stage
      className={cn(
        'group/stage relative select-none data-panning:cursor-grab',
        // On a page, a vertical swipe still scrolls.
        embedded ? 'touch-pan-y' : 'touch-none overflow-hidden',
        cursors[tool],
        className,
      )}
      {...handlers}
    >
      {zoom > 0 && (
        <>
          <div
            className={cn(
              'absolute rounded-[8px]',
              !embedded && 'shadow-board',
              empty &&
                'bg-[conic-gradient(var(--tile-strong)_25%,var(--panel)_0_50%,var(--tile-strong)_0_75%,var(--panel)_0)] bg-[length:20px_20px]',
              embedded && 'rounded-[inherit]',
            )}
            style={place({
              x: width / 2,
              y: height / 2,
              width,
              height,
              rotation: 0,
            })}
          >
            <DesignCanvas width={width} height={height} zoom={zoom} />
            {board}
            <GradientPoints />
          </div>
          <Overlay
            selected={selected}
            hovered={outlined}
            feedback={feedback}
            place={place}
            editing={Boolean(editing)}
          />
          {active?.type === 'text' && (
            <TextEditor
              key={active.id}
              layer={active}
              zoom={zoom}
              style={place(active)}
            />
          )}
        </>
      )}
      {children}
    </div>
  )
}
