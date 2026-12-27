'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Button } from '@/components/ui/button'
import type { Design } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

export type FanCard = { id: string; name: string; design: Design }

/** A swipe shorter than this is a tap. */
const swipe = 36

/**
 * A hand of cards: the front one flat, two turned at each side and further
 * back. All of them end inside the rails, so nothing has to be cut off.
 */
function place(steps: number) {
  const away = Math.min(Math.abs(steps), 3)
  const side = Math.sign(steps)
  // How far a card reaches depends on the room between the rails.
  const x = ['0px', 'var(--near)', 'var(--far)', 'var(--near)'][away]
  const scale = [1, 0.84, 0.68, 0.5][away]
  return {
    zIndex: 4 - away,
    opacity: away > 2 ? 0 : 1,
    transform: `translate(calc(${x} * ${side}), ${[0, 3, 4, 6][away]}%) rotate(${side * [0, 5, 10, 14][away]}deg) scale(${scale})`,
  }
}

/** Cards further back sink into the page a little. */
const veils = ['opacity-0', 'opacity-10', 'opacity-45', 'opacity-60']

/**
 * A hand of cards. The arrows, a swipe or a side card deal the next one, and
 * a press on the front card opens it.
 * While `cards` is empty it keeps its size, so nothing below it moves.
 */
export function CardFan({
  label,
  cards,
  badge,
  onOpen,
}: {
  label: string
  cards: FanCard[]
  /** Floats above the front card. */
  badge?: (card: FanCard) => ReactNode
  onOpen: (card: FanCard) => void
}) {
  const [front, setFront] = useState(0)
  const from = useRef<number | null>(null)
  const swiped = useRef(false)
  const count = cards.length

  /** Steps from the front card to this one, the short way around. */
  function stepsTo(index: number) {
    const ahead = (index - front + count) % count
    return ahead > count / 2 ? ahead - count : ahead
  }

  function move(steps: number) {
    if (!count || !steps) return
    setFront((index) => (index + steps + count) % count)
    playSound('select')
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
  }

  function onPointerDown(event: PointerEvent) {
    from.current = event.clientX
    swiped.current = false
  }

  function onPointerUp(event: PointerEvent) {
    if (from.current === null) return
    const distance = event.clientX - from.current
    from.current = null
    if (Math.abs(distance) < swipe) return
    swiped.current = true
    move(distance > 0 ? -1 : 1)
  }

  return (
    <section
      aria-label={label}
      aria-roledescription="carousel"
      onKeyDown={onKeyDown}
      className="grid grid-cols-[minmax(0,1fr)] gap-8 md:gap-10"
    >
      <div className="overflow-x-clip pt-16 pb-6">
        <div
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          className="relative mx-auto aspect-[1200/630] w-[74%] max-w-[540px] touch-pan-y select-none [--far:27%] [--near:21%] md:w-[54%] md:[--far:52%] md:[--near:46%] lg:w-[46%] lg:[--far:69%] lg:[--near:60%]"
        >
          {badge && count > 0 && (
            <div className="-translate-x-1/2 absolute bottom-full left-1/2 mb-3.5">
              {badge(cards[front])}
            </div>
          )}
          {!count && (
            <span className="absolute inset-0 rounded-[clamp(16px,2vw,26px)] bg-tile" />
          )}
          {cards.map(({ id, name, design }, index) => {
            const steps = stepsTo(index)
            const away = Math.abs(steps)
            // One more than can be seen, so it is painted before its turn.
            if (away > 3) return null
            return (
              <button
                key={id}
                type="button"
                aria-label={`Open ${name} in the editor`}
                aria-hidden={steps !== 0}
                tabIndex={steps ? -1 : undefined}
                onClick={() => {
                  if (swiped.current) return
                  if (steps) move(steps)
                  else onOpen(cards[index])
                }}
                style={place(steps)}
                className={cn(
                  'group/card absolute inset-0 cursor-pointer overflow-hidden rounded-[clamp(14px,2vw,26px)] outline-offset-4 transition-[transform,opacity] duration-700 ease-spring will-change-transform motion-reduce:transition-none',
                  away > 1 ? 'shadow-panel' : 'shadow-float',
                  away > 2 && 'pointer-events-none',
                )}
              >
                <DesignPreview design={design} width={1200} label="" />
                <span
                  className={cn(
                    'pointer-events-none absolute inset-0 bg-background transition-opacity duration-500 ease-out',
                    veils[away],
                    steps && 'group-hover/card:opacity-0',
                  )}
                />
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex items-center justify-center gap-3">
        <Button
          size="icon"
          aria-label="Previous"
          onClick={() => move(-1)}
          className="size-12 rounded-full"
        >
          <ArrowLeft />
        </Button>
        <p aria-live="polite" className="w-40 text-center text-[15px]">
          {count > 0 && (
            <span key={front} className="focus-in inline-block">
              <span className="font-medium">{cards[front].name}</span>{' '}
              <span className="text-muted-foreground tabular-nums">
                {front + 1}/{count}
              </span>
            </span>
          )}
        </p>
        <Button
          size="icon"
          aria-label="Next"
          onClick={() => move(1)}
          className="size-12 rounded-full"
        >
          <ArrowRight />
        </Button>
      </div>
    </section>
  )
}
