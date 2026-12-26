'use client'

import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useRef,
  useState,
} from 'react'
import type { Area, PagePicture, PageSection } from '@/lib/capture/types'
import {
  type AreaHandle,
  areaOf,
  drawArea,
  moveArea,
  resizeArea,
  sameArea,
  sectionAt,
} from '@/lib/editor/area'
import type { Point } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

const handles: Record<AreaHandle, string> = {
  n: 'top-0 left-1/2 h-1.5 w-9 cursor-ns-resize',
  s: 'top-full left-1/2 h-1.5 w-9 cursor-ns-resize',
  w: 'top-1/2 left-0 h-9 w-1.5 cursor-ew-resize',
  e: 'top-1/2 left-full h-9 w-1.5 cursor-ew-resize',
  nw: 'top-0 left-0 size-3 cursor-nwse-resize',
  ne: 'top-0 left-full size-3 cursor-nesw-resize',
  sw: 'top-full left-0 size-3 cursor-nesw-resize',
  se: 'top-full left-full size-3 cursor-nwse-resize',
}

type Drag = {
  kind: AreaHandle | 'move' | 'draw'
  from: Point
  area: Area
  /** The last place of the pointer, so scrolling can keep dragging. */
  at: { x: number; y: number }
  moved: boolean
  frame: number
}

/** How fast the page scrolls while a drag is held near its edge. */
function edgeSpeed(at: number, start: number, end: number) {
  const zone = 56
  if (at < start + zone) return -Math.ceil((start + zone - at) / 4)
  if (at > end - zone) return Math.ceil((at - end + zone) / 4)
  return 0
}

type PageSheetProps = {
  picture: PagePicture
  source: string
  area: Area
  onChange: (area: Area) => void
  scroller: RefObject<HTMLDivElement | null>
}

/**
 * The page as one long sheet. A press picks the section under it, a drag
 * draws a new frame, and the frame itself can be moved and resized.
 */
export function PageSheet({
  picture,
  source,
  area,
  onChange,
  scroller,
}: PageSheetProps) {
  const sheet = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const [hovered, setHovered] = useState<PageSection | null>(null)
  const [dragging, setDragging] = useState(false)

  const percent = (value: number, of: number) => `${(value / of) * 100}%`
  const box = ({ x, y, width, height }: Area) => ({
    left: percent(x, picture.width),
    top: percent(y, picture.height),
    width: percent(width, picture.width),
    height: percent(height, picture.height),
  })

  function pointAt(clientX: number, clientY: number): Point {
    const rect = sheet.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    const scale = picture.width / rect.width
    return { x: (clientX - rect.left) * scale, y: (clientY - rect.top) * scale }
  }

  function follow() {
    const current = drag.current
    if (!current) return
    const to = pointAt(current.at.x, current.at.y)
    const { kind, from, area: start } = current
    onChange(
      kind === 'draw'
        ? drawArea(from, to, picture)
        : kind === 'move'
          ? moveArea(start, { x: to.x - from.x, y: to.y - from.y }, picture)
          : resizeArea(start, kind, to, picture),
    )
  }

  /** Keeps going while the pointer rests at the top or bottom edge. */
  function autoScroll() {
    const current = drag.current
    const element = scroller.current
    if (!current || !element) return
    const { top, bottom } = element.getBoundingClientRect()
    const speed = current.moved ? edgeSpeed(current.at.y, top, bottom) : 0
    if (speed) {
      element.scrollTop += speed
      follow()
    }
    current.frame = requestAnimationFrame(autoScroll)
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    const target = event.target as HTMLElement
    const handle = target.closest<HTMLElement>('[data-handle]')?.dataset.handle
    // A finger on the page scrolls it. Only the handles take a touch.
    if (event.pointerType === 'touch' && !handle) return
    const inside = target.closest('[data-frame]')
    drag.current = {
      kind: (handle as AreaHandle) ?? (inside ? 'move' : 'draw'),
      from: pointAt(event.clientX, event.clientY),
      area,
      at: { x: event.clientX, y: event.clientY },
      moved: false,
      frame: requestAnimationFrame(autoScroll),
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current) {
      if (event.pointerType === 'touch') return
      const inside = (event.target as HTMLElement).closest('[data-frame]')
      const { y } = pointAt(event.clientX, event.clientY)
      setHovered(inside ? null : (sectionAt(picture.sections, y) ?? null))
      return
    }
    const { x, y } = current.at
    if (!current.moved && Math.hypot(event.clientX - x, event.clientY - y) < 5)
      return
    current.moved = true
    current.at = { x: event.clientX, y: event.clientY }
    setHovered(null)
    setDragging(true)
    follow()
  }

  function onPointerEnd() {
    const current = drag.current
    if (!current) return
    cancelAnimationFrame(current.frame)
    setDragging(false)
    if (current.moved) playSound('snap')
    // The click that follows still needs to know whether this was a drag.
    setTimeout(() => {
      drag.current = null
    })
  }

  function choose(event: {
    target: EventTarget
    clientX: number
    clientY: number
  }) {
    if (drag.current?.moved) return
    if ((event.target as HTMLElement).closest('[data-frame]')) return
    const { y } = pointAt(event.clientX, event.clientY)
    const section = sectionAt(picture.sections, y)
    if (!section) return
    onChange(areaOf(section, picture))
    setHovered(null)
    playSound('select')
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = event.altKey ? 100 : 10
    const [dx, dy] = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[event.key] ?? [0, 0]
    if (!dx && !dy) return
    event.preventDefault()
    const corner = { x: area.x + area.width + dx, y: area.y + area.height + dy }
    onChange(
      event.shiftKey
        ? resizeArea(area, 'se', corner, picture)
        : moveArea(area, { x: dx, y: dy }, picture),
    )
  }

  const glide =
    !dragging &&
    'transition-[top,left,width,height] duration-260 ease-out motion-reduce:transition-none'
  const outline = hovered && areaOf(hovered, picture)
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: the list of parts beside it does the same from the keyboard.
    <div
      ref={sheet}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onPointerLeave={() => setHovered(null)}
      onClick={choose}
      className="relative cursor-crosshair select-none rounded-[14px] bg-white shadow-board"
      style={{ aspectRatio: `${picture.width} / ${picture.height}` }}
    >
      {/* biome-ignore lint/performance/noImgElement: the picture is already in memory. */}
      <img
        src={source}
        alt={`The whole page of ${picture.title}`}
        draggable={false}
        className="block size-full rounded-[inherit]"
      />
      {outline && !sameArea(outline, area) && (
        <span
          aria-hidden
          className="pointer-events-none absolute z-10 border-2 border-white/80 border-dashed bg-white/12"
          style={box(outline)}
        >
          <span className="absolute top-2 left-2 max-w-[calc(100%-16px)] truncate rounded-full bg-black/75 px-2.5 py-1 text-white text-xs">
            {hovered.name}
          </span>
        </span>
      )}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
      >
        <span
          className={cn(
            'absolute [box-shadow:0_0_0_9999px_rgb(8_8_16/0.5)]',
            glide,
          )}
          style={box(area)}
        />
      </span>
      {/* biome-ignore lint/a11y/useSemanticElements: a frame on a picture has no native element. */}
      <div
        data-frame
        role="group"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: arrow keys move the frame.
        tabIndex={0}
        aria-label="Chosen part. Arrow keys move it, and Shift with arrow keys resizes it."
        onKeyDown={onKeyDown}
        className={cn(
          'absolute cursor-move rounded-[3px] outline-2 outline-ink outline-offset-0',
          glide,
        )}
        style={box(area)}
      >
        {(Object.keys(handles) as AreaHandle[]).map((handle) => (
          <span
            key={handle}
            data-handle={handle}
            className={cn(
              '-translate-x-1/2 -translate-y-1/2 absolute touch-none rounded-full border border-ink bg-white shadow-sm before:absolute before:inset-[-9px]',
              handles[handle],
            )}
          />
        ))}
      </div>
    </div>
  )
}
