'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { signature } from '@/lib/site/signature'
import { cn } from '@/lib/utils'

/** How far the pen gets in a millisecond, and how long it is up in between. */
const speed = 0.5
const lift = 90

/** When each stroke begins and how long it takes, one after the other. */
const strokes = signature.strokes.map(({ path, length }, index, all) => {
  const before = all.slice(0, index)
  const start = before.reduce((sum, one) => sum + one.length / speed, 250)
  const style = {
    '--after': `${Math.round(start + index * lift)}ms`,
    '--for': `${Math.round(length / speed)}ms`,
  } as CSSProperties
  return { path, style }
})

/** Megh's autograph. It is written when it comes into view. */
export function Signature({ className }: { className?: string }) {
  const place = useRef<SVGSVGElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!place.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setSeen(true)
        observer.disconnect()
      },
      { threshold: 0.6 },
    )
    observer.observe(place.current)
    return () => observer.disconnect()
  }, [])

  return (
    <svg
      ref={place}
      viewBox={signature.viewBox}
      role="img"
      aria-label="Signature of Megh Bari"
      className={cn('fill-none stroke-pen', className)}
    >
      {strokes.map(({ path, style }) => (
        <path
          key={path}
          d={path}
          pathLength={1}
          strokeWidth={2.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={seen ? 'signing' : 'opacity-0'}
          style={style}
        />
      ))}
    </svg>
  )
}
