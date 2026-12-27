import { type Area, type PageSection, pageLimits } from '../capture/types'
import { clamp } from './geometry'
import type { Point } from './types'

/** Which edges a handle moves. "se" is the bottom right corner. */
export type AreaHandle = 'n' | 'e' | 's' | 'w' | 'ne' | 'se' | 'sw' | 'nw'

type Page = { width: number; height: number }

const smallest = { width: 120, height: 80 }

const round = ({ x, y, width, height }: Area): Area => ({
  x: Math.round(x),
  y: Math.round(y),
  width: Math.round(width),
  height: Math.round(height),
})

export const moveArea = (area: Area, by: Point, page: Page) =>
  round({
    ...area,
    x: clamp(area.x + by.x, 0, page.width - area.width),
    y: clamp(area.y + by.y, 0, page.height - area.height),
  })

/** Drags one handle to a point. The opposite edge stays where it is. */
export function resizeArea(
  area: Area,
  handle: AreaHandle,
  { x, y }: Point,
  page: Page,
) {
  let left = area.x
  let top = area.y
  let right = area.x + area.width
  let bottom = area.y + area.height
  const { width, height } = smallest
  const tallest = pageLimits.area
  if (handle.includes('w')) left = clamp(x, 0, right - width)
  if (handle.includes('e')) right = clamp(x, left + width, page.width)
  if (handle.includes('n'))
    top = clamp(y, Math.max(0, bottom - tallest), bottom - height)
  if (handle.includes('s'))
    bottom = clamp(y, top + height, Math.min(page.height, top + tallest))
  return round({ x: left, y: top, width: right - left, height: bottom - top })
}

/** The box between two points, whichever way it was drawn. */
export function drawArea(from: Point, to: Point, page: Page) {
  const corner: AreaHandle = `${to.y < from.y ? 'n' : 's'}${to.x < from.x ? 'w' : 'e'}`
  const start = {
    x: clamp(from.x, 0, page.width - 1),
    y: clamp(from.y, 0, page.height - 1),
    width: 0,
    height: 0,
  }
  return moveArea(resizeArea(start, corner, to, page), { x: 0, y: 0 }, page)
}

/** A whole section, from edge to edge. */
export const areaOf = ({ y, height }: PageSection, page: Page): Area => ({
  x: 0,
  y,
  width: page.width,
  height: Math.min(height, pageLimits.area, page.height - y),
})

/** The section under a point. Between two sections it is the one above. */
export const sectionAt = (sections: PageSection[], y: number) =>
  sections.findLast((section) => section.y <= y) ?? sections[0]

export const sameArea = (a: Area, b: Area) =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height
