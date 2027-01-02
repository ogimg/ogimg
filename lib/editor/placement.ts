import { type Bounds, boundsToBox } from './geometry'
import type { Point, Size } from './types'

/**
 * A place on the canvas. -1 is left or top, 0 is the middle, 1 is right or
 * bottom, and anything between is that share of the way.
 */
export type Spot = { x: number; y: number }

/** Sides from -1 to 1, evenly apart, the middle included. */
const sides = (count: number) =>
  Array.from({ length: count }, (_, i) => (i * 2 - (count - 1)) / (count - 1))

/** Seven across and five down, so halves, thirds and quarters are all there. */
export const columns = 7
export const rows = 5
export const spots: Spot[] = sides(rows).flatMap((y) =>
  sides(columns).map((x) => ({ x, y })),
)

/** The gap to the edge, as a share of the canvas width. */
const margin = 0.06
/** How much of the picture slips past the edge when it runs off. */
const past = 0.16

/** How far the middle of a box may go from the middle of the canvas. */
function reachOf(box: Size, canvas: Size, runsOff: boolean): Point {
  const along = (size: number, room: number) =>
    room / 2 - size / 2 - (runsOff ? -size * past : canvas.width * margin)
  return {
    x: along(box.width, canvas.width),
    y: along(box.height, canvas.height),
  }
}

/** The middle of a box that sits at a spot. */
export function spotCenter(
  spot: Spot,
  box: Size,
  canvas: Size,
  runsOff: boolean,
): Point {
  const reach = reachOf(box, canvas, runsOff)
  return {
    x: canvas.width / 2 + spot.x * reach.x,
    y: canvas.height / 2 + spot.y * reach.y,
  }
}

/** Where a box is between the outer spots, when it is at none of them. */
export function sideOf(
  box: Size & Point,
  canvas: Size,
  runsOff: boolean,
): Spot {
  const reach = reachOf(box, canvas, runsOff)
  const along = (off: number, far: number) =>
    Math.abs(far) < 1 ? 0 : Math.min(1, Math.max(-1, off / far))
  return {
    x: along(box.x - canvas.width / 2, reach.x),
    y: along(box.y - canvas.height / 2, reach.y),
  }
}

/**
 * The spot a box is at now, if it is at one. In the middle both kinds are the
 * same place, so the one that is asked for comes first.
 */
export function spotOf(bounds: Bounds, canvas: Size, prefersOff = false) {
  const box = boundsToBox(bounds)
  for (const runsOff of [prefersOff, !prefersOff]) {
    let best: { spot: Spot; away: number } | undefined
    for (const spot of spots) {
      const at = spotCenter(spot, box, canvas, runsOff)
      const [x, y] = [Math.abs(at.x - box.x), Math.abs(at.y - box.y)]
      if (x >= 1.5 || y >= 1.5) continue
      // A box that fills the canvas is at many spots at once: the middle wins.
      const away = x + y + (Math.abs(spot.x) + Math.abs(spot.y)) / 100
      if (!best || away < best.away) best = { spot, away }
    }
    if (best) return { spot: best.spot, runsOff }
  }
  return null
}
