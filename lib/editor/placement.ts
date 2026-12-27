import { type Bounds, boundsToBox } from './geometry'
import type { Point, Size } from './types'

/** A spot on a three by three grid. -1 is left or top, 1 is right or bottom. */
export type Spot = { x: -1 | 0 | 1; y: -1 | 0 | 1 }

const steps = [-1, 0, 1] as const
export const spots: Spot[] = steps.flatMap((y) => steps.map((x) => ({ x, y })))

/** The gap to the edge, as a share of the canvas width. */
const margin = 0.06
/** How much of the picture slips past the edge when it runs off. */
const past = 0.16

/** The middle of a box that sits at a spot. */
export function spotCenter(
  spot: Spot,
  box: Size,
  canvas: Size,
  runsOff: boolean,
): Point {
  const gap = canvas.width * margin
  const along = (side: number, size: number, room: number) => {
    if (!side) return room / 2
    const inset = runsOff ? -size * past : gap
    return side < 0 ? inset + size / 2 : room - inset - size / 2
  }
  return {
    x: along(spot.x, box.width, canvas.width),
    y: along(spot.y, box.height, canvas.height),
  }
}

/** The spot a box is at now, if it is at one. */
export function spotOf(bounds: Bounds, canvas: Size) {
  const box = boundsToBox(bounds)
  for (const runsOff of [false, true])
    for (const spot of spots) {
      const at = spotCenter(spot, box, canvas, runsOff)
      if (Math.abs(at.x - box.x) < 1.5 && Math.abs(at.y - box.y) < 1.5)
        return { spot, runsOff }
    }
  return null
}
