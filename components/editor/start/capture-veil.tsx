'use client'

import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { hexToRgb } from '@/lib/editor/color'
import { bayer8 } from '@/lib/render/effects'
import { cn } from '@/lib/utils'
import { useEditor, useView } from '../context'
import { useCommands } from '../use-commands'

const cols = 150
const frameTime = 1000 / 24
const leaveTime = 800

/** Two crossing swells, so the tone rolls without ever repeating exactly. */
const swell = (x: number, y: number, time: number) =>
  0.5 +
  0.26 * Math.sin(x * 5.2 + time * 1.1 + 1.6 * Math.sin(y * 4.1 - time * 0.7)) +
  0.2 * Math.sin(y * 6.4 - x * 2.3 + time * 0.9)

/**
 * A print developing on the artboard while a site opens. When the picture is
 * ready the dots lift off in Bayer order and leave the design behind them.
 */
function Veil({ leaving, onGone }: { leaving: boolean; onGone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const phase = useRef({ leaving, since: 0 })
  const gone = useRef(onGone)
  gone.current = onGone

  useEffect(() => {
    phase.current = { leaving, since: performance.now() }
  }, [leaving])

  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext('2d')
    if (!element || !ctx) return
    const { clientWidth, clientHeight } = element
    const rows = Math.max(1, Math.round((cols * clientHeight) / clientWidth))
    element.width = cols
    element.height = rows
    const image = ctx.createImageData(cols, rows)
    const style = getComputedStyle(element)
    const ink = hexToRgb(style.getPropertyValue('--ink').trim())
    const paper = hexToRgb(style.getPropertyValue('--panel').trim())
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    let frame = 0
    let last = 0

    function draw(now: number) {
      frame = requestAnimationFrame(draw)
      if (now - last < frameTime - 2) return
      last = now
      const time = still ? 2 : (now - start) / 1000
      const { leaving: out, since } = phase.current
      const lifted = out ? Math.min(1, (now - since) / leaveTime) : 0
      for (let i = 0; i < cols * rows; i++) {
        const col = i % cols
        const row = Math.floor(i / cols)
        const threshold = bayer8[((row & 7) << 3) | (col & 7)]
        const x = col / cols
        const tone =
          swell(x * 1.9, row / cols, time) * (0.5 + 0.35 * Math.min(1, time))
        const at = i * 4
        image.data.set(tone > threshold ? ink : paper, at)
        // The left edge clears first, so the picture wipes in like a print.
        image.data[at + 3] = threshold < lifted * 1.8 - x * 0.8 ? 0 : 255
      }
      ctx?.putImageData(image, 0, 0)
      if (lifted === 1) {
        cancelAnimationFrame(frame)
        gone.current()
      }
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full rounded-[inherit] [image-rendering:pixelated]"
    />
  )
}

/** Shows the veil while an empty canvas is waiting for its site. */
export function CaptureVeil() {
  const active = useEditor(
    (state) => state.capturing !== null && state.design.layers.length === 0,
  )
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (active) setShown(true)
  }, [active])
  return shown ? (
    <Veil leaving={!active} onGone={() => setShown(false)} />
  ) : null
}

/** Names the site being opened and lets the person stop waiting. */
export function CaptureStatus() {
  const site = useEditor((state) => state.capturing)
  const empty = useEditor((state) => state.design.layers.length === 0)
  const commands = useCommands()
  const [slow, setSlow] = useState(false)
  const x = useView((state) => state.x)
  const y = useView((state) => state.y)

  useEffect(() => {
    setSlow(false)
    if (!site) return
    const timer = setTimeout(() => setSlow(true), 9000)
    return () => clearTimeout(timer)
  }, [site])

  if (!site) return null
  return (
    <output
      data-stage-ui
      // In the middle of an empty canvas, wherever that is right now.
      style={
        empty
          ? { left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }
          : undefined
      }
      className={cn(
        'fade-in-0 zoom-in-97 -translate-x-1/2 absolute z-10 flex max-w-[calc(100%-24px)] animate-in items-center gap-2.5 rounded-full bg-panel py-1.5 pr-1.5 pl-4 text-sm shadow-float duration-240 ease-out',
        empty ? '-translate-y-1/2' : 'top-5 left-1/2',
      )}
    >
      <span
        aria-hidden
        className="grid size-3 animate-spin place-items-start rounded-full border-2 border-tile-strong border-t-ink [animation-duration:900ms]"
      />
      <span className="truncate">
        {slow ? `Still opening ${site}` : `Opening ${site}`}
      </span>
      <Button
        variant="tile"
        size="icon-sm"
        aria-label="Cancel"
        onClick={commands.cancelCapture}
        className="rounded-full"
      >
        <X />
      </Button>
    </output>
  )
}
