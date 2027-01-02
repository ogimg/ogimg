'use client'

import { useInView } from 'motion/react'
import { useId, useRef } from 'react'
import { cn } from '@/lib/utils'

/** Five points, counted from the top, on a circle of `radius`. */
const around = (radius: number, turn = 0) =>
  Array.from({ length: 5 }, (_, i) => {
    const angle = ((i * 72 + turn - 90) * Math.PI) / 180
    return [
      (12 + radius * Math.cos(angle)).toFixed(2),
      (12 + radius * Math.sin(angle)).toFixed(2),
    ]
  })

const tips = around(8.9)
const dips = around(4.7, 36)
const starPath = `M${tips.flatMap((tip, i) => [tip, dips[i]].map((p) => p.join(' '))).join('L')}Z`
const sparkStarts = around(9.5, 36)
const sparkEnds = around(12, 36)
const sparkPath = sparkStarts
  .map((from, i) => `M${from.join(' ')}L${sparkEnds[i].join(' ')}`)
  .join('')

/** A gold star with soft points. It turns to its next point on hover. */
function GoldStar({ play }: { play: string }) {
  const gold = useId()
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4.5! overflow-visible transition-transform duration-500 ease-spring group-hover/star:rotate-72 group-hover/star:scale-112 motion-reduce:transition-none"
    >
      <linearGradient
        id={gold}
        gradientUnits="userSpaceOnUse"
        x1="12"
        y1="2"
        x2="12"
        y2="21"
      >
        <stop stopColor="#ffd543" />
        <stop offset="1" stopColor="#f9a300" />
      </linearGradient>
      <path
        d={sparkPath}
        fill="none"
        stroke="#f9a300"
        strokeWidth="1.6"
        strokeLinecap="round"
        className={cn('star-spark', play)}
      />
      <path
        d={starPath}
        fill={`url(#${gold})`}
        stroke={`url(#${gold})`}
        strokeWidth="3"
        strokeLinejoin="round"
        className={cn('star-land origin-center', play)}
      />
    </svg>
  )
}

/** One wheel of the counter. Each wheel to the right goes round once more. */
function Wheel({
  digit,
  place,
  play,
}: {
  digit: number
  place: number
  play: string
}) {
  const last = Math.min(place, 2) * 10 + digit
  return (
    <span className="mask-y-from-80% block h-6 overflow-hidden">
      <span
        className={cn('wheel block', play)}
        style={{
          transform: `translateY(${last * -1.5}rem)`,
          animationDelay: `${450 + place * 90}ms`,
        }}
      >
        {Array.from({ length: last + 1 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a wheel never changes its order.
          <span key={i} className="block h-6 leading-6">
            {i % 10}
          </span>
        ))}
      </span>
    </span>
  )
}

/** The stars on GitHub. They are counted up once, when they come into view. */
export function StarCount({ stars }: { stars: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true })
  const play = seen ? '' : '[animation-play-state:paused]'
  return (
    <span
      ref={ref}
      className="ml-1 flex items-center gap-1.5 border-current/20 border-l pl-3"
    >
      <GoldStar play={play} />
      <span className="sr-only">{stars} stars</span>
      <span aria-hidden className="flex tabular-nums">
        {Array.from(stars, (sign, i) => {
          const key = `${i}${sign}`
          return /\d/.test(sign) ? (
            <Wheel key={key} digit={Number(sign)} place={i} play={play} />
          ) : (
            <span key={key} className="leading-6">
              {sign}
            </span>
          )
        })}
      </span>
    </span>
  )
}
