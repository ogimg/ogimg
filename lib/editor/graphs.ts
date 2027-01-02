import { createDraw } from './create'
import type { DrawLayer } from './types'

type Point = { x: number; y: number }

/**
 * A smooth path through the values that never swings past them, so a graph
 * shows no highs or lows that are not in its numbers.
 */
function smooth(values: number[], steps = 10): Point[] {
  const last = values.length - 1
  const rise = values.slice(1).map((value, i) => value - values[i])
  const slopes = values.map((_, i) => {
    if (i === 0) return rise[0]
    if (i === last) return rise[last - 1]
    const [before, after] = [rise[i - 1], rise[i]]
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })
  const points: Point[] = []
  for (let i = 0; i < last; i++)
    for (let step = 0; step < steps; step++) {
      const t = step / steps
      const [t2, t3] = [t * t, t * t * t]
      const y =
        (2 * t3 - 3 * t2 + 1) * values[i] +
        (t3 - 2 * t2 + t) * slopes[i] +
        (3 * t2 - 2 * t3) * values[i + 1] +
        (t3 - t2) * slopes[i + 1]
      points.push({ x: (i + t) / last, y })
    }
  return [...points, { x: 1, y: values[last] }]
}

/** A line through values from 0 to 1, in a box given by its top left corner. */
export const curve = (
  values: number[],
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  patch: Partial<DrawLayer> = {},
) =>
  createDraw({
    name: 'Line',
    x: x + width / 2,
    y: y + height / 2,
    width,
    height,
    color,
    strokeWidth: 6,
    points: smooth(values).map((point) => ({ x: point.x, y: 1 - point.y })),
    ...patch,
  })

/** Part of a ring. It starts at the top and runs clockwise, in turns. */
export function arc(
  x: number,
  y: number,
  size: number,
  from: number,
  to: number,
  color: string,
  strokeWidth: number,
  name = 'Ring',
) {
  const steps = Math.max(8, Math.ceil(Math.abs(to - from) * 120))
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (from + ((to - from) * i) / steps) * Math.PI * 2
    return { x: (Math.sin(angle) * size) / 2, y: (-Math.cos(angle) * size) / 2 }
  })
  // The box fits the arc itself, so half a ring is not as tall as a whole one.
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  const [left, top] = [Math.min(...xs), Math.min(...ys)]
  const width = Math.max(1, Math.max(...xs) - left)
  const height = Math.max(1, Math.max(...ys) - top)
  return createDraw({
    name,
    x: x + left + width / 2,
    y: y + top + height / 2,
    width,
    height,
    color,
    strokeWidth,
    points: points.map((point) => ({
      x: (point.x - left) / width,
      y: (point.y - top) / height,
    })),
  })
}

/**
 * A ring cut into shares. The ends are round, so each piece gives up the
 * width of its ends and a little air.
 */
export function donut(
  x: number,
  y: number,
  size: number,
  strokeWidth: number,
  shares: { name: string; part: number; color: string }[],
) {
  const total = shares.reduce((sum, { part }) => sum + part, 0)
  const trim = (strokeWidth * 0.5 + 4) / (Math.PI * size)
  let start = 0
  return shares.map(({ name, part, color }) => {
    const end = start + part / total
    const piece = arc(
      x,
      y,
      size,
      start + trim,
      end - trim,
      color,
      strokeWidth,
      name,
    )
    start = end
    return piece
  })
}
