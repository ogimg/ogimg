'use client'

import { useInView } from 'motion/react'
import { useRef } from 'react'
import { cn } from '@/lib/utils'

/** One wheel of the counter. Each wheel to the right goes round once more. */
function Wheel({
  digit,
  place,
  delay,
  play,
}: {
  digit: number
  place: number
  delay: number
  play: string
}) {
  const last = Math.min(place, 2) * 10 + digit
  return (
    <span className="relative block h-lh overflow-x-visible overflow-y-clip">
      {/* The last digit sets the width, so a 1 takes no more room than it needs. */}
      <span className="invisible">{digit}</span>
      <span
        className={cn(
          'wheel absolute inset-x-0 top-0 flex flex-col items-center',
          play,
        )}
        style={{
          transform: `translateY(calc(${-last} * 1lh))`,
          animationDelay: `${delay + place * 90}ms`,
        }}
      >
        {Array.from({ length: last + 1 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a wheel never changes its order.
          <span key={i} className="block h-lh shrink-0">
            {i % 10}
          </span>
        ))}
      </span>
    </span>
  )
}

/**
 * A number that is counted up once, when it comes into view. Its wheels are as
 * tall as a line, so the size and line height come from around it. Screen
 * readers need the number from somewhere else.
 */
export function RollingNumber({
  value,
  delay = 0,
  className,
}: {
  value: string
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true })
  const play = seen ? '' : '[animation-play-state:paused]'
  return (
    <span
      ref={ref}
      aria-hidden
      className={cn('-mx-[0.1em] mask-y-from-86% flex px-[0.1em]', className)}
    >
      {Array.from(value, (sign, i) => {
        const key = `${i}${sign}`
        return /\d/.test(sign) ? (
          <Wheel
            key={key}
            digit={Number(sign)}
            place={i}
            delay={delay}
            play={play}
          />
        ) : (
          <span key={key}>{sign}</span>
        )
      })}
    </span>
  )
}
