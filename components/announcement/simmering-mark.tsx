import type { CSSProperties } from 'react'
import { mark } from '@/lib/site/mark'

/** Three wisps of steam, as columns and how far each pixel leans, going up. */
const wisps = [
  { x: 2, start: 4, lean: [0, 0, 1, 1, 0, 0] },
  { x: 5, start: 0, lean: [0, 1, 1, 0, 0, 1, 1, 0] },
  { x: 9, start: 7, lean: [0, 0, -1, -1, 0, 0] },
]
const rise = 9

/** The ogimg O on the stove: its light pixels warm up and steam comes off. */
export const SimmeringMark = ({ className }: { className?: string }) => (
  <svg
    viewBox={`0 ${-rise} ${mark.grid} ${mark.grid + rise}`}
    aria-hidden="true"
    className={className}
  >
    <g className="fill-ink">
      {wisps.map(({ x, start, lean }) =>
        lean.map((shift, step) => (
          <rect
            key={`${x}-${-step}`}
            x={x + shift}
            y={-2 - step}
            width="1"
            height="1"
            className="steam"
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
