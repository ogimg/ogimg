'use client'

import { useId } from 'react'
import { useEditor, useView } from '../context'

/**
 * Small crosses on the table, set by the canvas itself. A whole number of cells
 * fits on each side of it, with a cross in the middle of each, so the nearest
 * ones always keep half a cell of air and none is ever cut by its edge.
 */
export function StageGrid() {
  const id = useId()
  const { width, height } = useEditor((state) => state.design)
  const zoom = useView((state) => state.zoom)
  const x = useView((state) => state.x)
  const y = useView((state) => state.y)
  if (!zoom) return null

  // Cells halve or double with the zoom, so the crosses stay as far apart.
  const level = 2 ** Math.round(Math.log2((150 * zoom) / 92))
  const cellsOf = (side: number) =>
    Math.max(1, Math.round((side / 150) * level))
  const cell = {
    width: (width * zoom) / cellsOf(width),
    height: (height * zoom) / cellsOf(height),
  }
  const arm = 4
  const cx = cell.width / 2
  const cy = cell.height / 2
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: it is hidden, and says nothing.
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full text-(--cross) [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_72px,#000_calc(100%-72px),transparent),linear-gradient(to_bottom,transparent,#000_72px,#000_calc(100%-170px),transparent_calc(100%-110px))]"
    >
      <defs>
        <pattern
          id={id}
          patternUnits="userSpaceOnUse"
          width={cell.width}
          height={cell.height}
        >
          <path
            d={`M${cx - arm} ${cy}h${arm * 2}M${cx} ${cy - arm}v${arm * 2}`}
            stroke="currentColor"
            strokeLinecap="round"
          />
        </pattern>
      </defs>
      {/* The pattern starts at the corner of the canvas. */}
      {/* biome-ignore lint/a11y/noSvgWithoutTitle: it only moves the origin. */}
      <svg x="50%" y="50%" overflow="visible" aria-hidden>
        <g
          transform={`translate(${x - (width * zoom) / 2} ${y - (height * zoom) / 2})`}
        >
          <rect
            x={-cell.width * 40}
            y={-cell.height * 40}
            width={width * zoom + cell.width * 80}
            height={height * zoom + cell.height * 80}
            fill={`url(#${id})`}
          />
        </g>
      </svg>
    </svg>
  )
}
