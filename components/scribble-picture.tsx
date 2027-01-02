import type { CSSProperties } from 'react'
import { scribbles } from '@/lib/editor/scribbles'
import type { ScribbleId } from '@/lib/editor/types'
import { cn } from '@/lib/utils'

/** A scribble in the page itself, made of the same strokes as on the canvas. */
export function ScribblePicture({
  id,
  weight = 2,
  drawn = false,
  className,
}: {
  id: ScribbleId
  /** Width of the pen in screen pixels. */
  weight?: number
  /** Draws it stroke by stroke when it appears. */
  drawn?: boolean
  className?: string
}) {
  const { box, strokes } = scribbles[id]
  return (
    <svg
      aria-hidden="true"
      viewBox={box.join(' ')}
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('overflow-visible', className)}
    >
      {strokes.map((stroke, index) => (
        <path
          key={stroke}
          d={stroke}
          vectorEffect={drawn ? undefined : 'non-scaling-stroke'}
          pathLength={drawn ? 1 : undefined}
          className={drawn ? 'pen-stroke' : undefined}
          style={{ '--i': index } as CSSProperties}
        />
      ))}
    </svg>
  )
}
