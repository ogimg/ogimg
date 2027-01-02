import type { CSSProperties } from 'react'
import { mark } from '@/lib/site/mark'
import { cn } from '@/lib/utils'

/** Three wisps of steam, as columns and how far each pixel leans, going up. */
const wisps = [
  { x: 2, start: 4, lean: [0, 0, 1, 1, 0, 0] },
  { x: 5, start: 0, lean: [0, 1, 1, 0, 0, 1, 1, 0] },
  { x: 9, start: 7, lean: [0, 0, -1, -1, 0, 0] },
]

/**
 * The ogimg O on the stove: its light pixels warm up and steam comes off. The
 * steam rises out of the top of the drawing, so the O keeps its own size.
 */
export const SimmeringMark = ({ className }: { className?: string }) => (
  <svg
    viewBox={`0 0 ${mark.grid} ${mark.grid}`}
    aria-hidden="true"
    className={cn('overflow-visible', className)}
  >
    <g className="fill-ink" shapeRendering="crispEdges">
      {wisps.map(({ x, start, lean }) =>
        lean.map((shift, step) => (
          <rect
            key={`${x}-${-step}`}
            x={x + shift}
            y={-2 - step}
            width="1"
            height="1"
            className="wisp"
            style={
              {
                '--i': start + step,
                '--thin': 1 - step / (lean.length + 1),
              } as CSSProperties
            }
          />
        )),
      )}
    </g>
    <path d={mark.shape} className="fill-foreground" />
    <path d={mark.light} className="warm fill-ink" />
  </svg>
)
