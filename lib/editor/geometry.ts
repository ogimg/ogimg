import type { Box, Layer, Point, Size } from './types'

export type Handle = { x: -1 | 0 | 1; y: -1 | 0 | 1 }
export type Bounds = {
  left: number
  top: number
  right: number
  bottom: number
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const round = (value: number, step = 0.01) =>
  Math.round(value / step) * step

const radians = (degrees: number) => (degrees * Math.PI) / 180

export function rotate({ x, y }: Point, degrees: number): Point {
  const cos = Math.cos(radians(degrees))
  const sin = Math.sin(radians(degrees))
  return { x: x * cos - y * sin, y: x * sin + y * cos }
}

/** Converts a canvas point into the box's own, unrotated space. */
export function toLocal(box: Box, point: Point): Point {
  return rotate({ x: point.x - box.x, y: point.y - box.y }, -box.rotation)
}

export function hitTest(box: Box, point: Point, padding = 0) {
  const { x, y } = toLocal(box, point)
  return (
    Math.abs(x) <= box.width / 2 + padding &&
    Math.abs(y) <= box.height / 2 + padding
  )
}

export function boxBounds(box: Box): Bounds {
  const cos = Math.abs(Math.cos(radians(box.rotation)))
  const sin = Math.abs(Math.sin(radians(box.rotation)))
  const halfWidth = (box.width * cos + box.height * sin) / 2
  const halfHeight = (box.width * sin + box.height * cos) / 2
  return {
    left: box.x - halfWidth,
    right: box.x + halfWidth,
    top: box.y - halfHeight,
    bottom: box.y + halfHeight,
  }
}

export function unionBounds(boxes: Box[]): Bounds {
  const bounds = boxes.map(boxBounds)
  return {
    left: Math.min(...bounds.map((b) => b.left)),
    top: Math.min(...bounds.map((b) => b.top)),
    right: Math.max(...bounds.map((b) => b.right)),
    bottom: Math.max(...bounds.map((b) => b.bottom)),
  }
}

export function boundsToBox(bounds: Bounds): Box {
  return {
    x: (bounds.left + bounds.right) / 2,
    y: (bounds.top + bounds.bottom) / 2,
    width: bounds.right - bounds.left,
    height: bounds.bottom - bounds.top,
    rotation: 0,
  }
}

export const intersects = (a: Bounds, b: Bounds) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top

type ResizeOptions = {
  keepRatio?: boolean
  fromCenter?: boolean
  min?: number
}

/**
 * Resizes a box by one handle. The opposite handle stays where it is on the
 * canvas, whatever the rotation, unless `fromCenter` pins the middle instead.
 */
export function resizeBox(
  box: Box,
  handle: Handle,
  pointer: Point,
  { keepRatio = false, fromCenter = false, min = 8 }: ResizeOptions = {},
): Box {
  const { width, height, rotation } = box
  const reach = fromCenter ? 2 : 1
  const anchor = fromCenter
    ? { x: 0, y: 0 }
    : { x: (-handle.x * width) / 2, y: (-handle.y * height) / 2 }
  const local = toLocal(box, pointer)
  let nextWidth = handle.x
    ? Math.max(min, (local.x - anchor.x) * handle.x * reach)
    : width
  let nextHeight = handle.y
    ? Math.max(min, (local.y - anchor.y) * handle.y * reach)
    : height

  if (keepRatio && handle.x && handle.y) {
    // Project the pointer onto the diagonal so both axes pull equally.
    const scale = Math.max(
      min / Math.min(width, height),
      (nextWidth * width + nextHeight * height) / (width ** 2 + height ** 2),
    )
    nextWidth = width * scale
    nextHeight = height * scale
  }

  const shift = fromCenter
    ? { x: 0, y: 0 }
    : rotate(
        {
          x: anchor.x + (handle.x * nextWidth) / 2,
          y: anchor.y + (handle.y * nextHeight) / 2,
        },
        rotation,
      )
  return {
    x: box.x + shift.x,
    y: box.y + shift.y,
    width: nextWidth,
    height: nextHeight,
    rotation,
  }
}

/** Angle from a center to the pointer, with 0° pointing up. */
export const angleTo = (center: Point, pointer: Point) =>
  (Math.atan2(pointer.y - center.y, pointer.x - center.x) * 180) / Math.PI + 90

/** Wraps to (-180, 180] and settles on the nearest useful angle. */
export function settleAngle(degrees: number, coarse = false) {
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180
  if (coarse) return Math.round(wrapped / 15) * 15
  const quarter = Math.round(wrapped / 90) * 90
  return Math.abs(wrapped - quarter) < 3 ? quarter : Math.round(wrapped)
}

export type Guide = { axis: 'x' | 'y'; at: number; from: number; to: number }

/**
 * Nudges moving bounds onto the canvas edges and center, or onto a neighbor.
 * Returns the correction and the guides to draw.
 */
export function snapBounds(
  moving: Bounds,
  neighbors: Bounds[],
  canvas: Size,
  threshold: number,
) {
  const page = { left: 0, top: 0, right: canvas.width, bottom: canvas.height }
  const guides: Guide[] = []
  const targets = [page, ...neighbors]

  function solve(axis: 'x' | 'y') {
    const [start, end] =
      axis === 'x' ? (['left', 'right'] as const) : (['top', 'bottom'] as const)
    const [crossStart, crossEnd] =
      axis === 'x' ? (['top', 'bottom'] as const) : (['left', 'right'] as const)
    const lines = (b: Bounds) => [b[start], (b[start] + b[end]) / 2, b[end]]
    let best: { delta: number; at: number; target: Bounds } | null = null
    for (const target of targets) {
      for (const at of lines(target)) {
        for (const edge of lines(moving)) {
          const delta = at - edge
          if (Math.abs(delta) > threshold) continue
          if (!best || Math.abs(delta) < Math.abs(best.delta) - 0.001)
            best = { delta, at, target }
        }
      }
    }
    if (!best) return 0
    guides.push({
      axis,
      at: best.at,
      from: Math.min(moving[crossStart], best.target[crossStart]),
      to: Math.max(moving[crossEnd], best.target[crossEnd]),
    })
    return best.delta
  }

  return { dx: solve('x'), dy: solve('y'), guides }
}

/** Scales a layer about a fixed point, including the sizes inside it. */
export function scaleLayer<T extends Layer>(
  layer: T,
  origin: Point,
  scale: number,
): T {
  const next = {
    ...layer,
    x: origin.x + (layer.x - origin.x) * scale,
    y: origin.y + (layer.y - origin.y) * scale,
    width: layer.width * scale,
    height: layer.height * scale,
  }
  if (next.type === 'text')
    next.size = layer.type === 'text' ? layer.size * scale : 0
  if (next.type === 'image' || next.type === 'shape' || next.type === 'redact')
    next.radius *= scale
  if (next.type === 'shape' || next.type === 'draw' || next.type === 'scribble')
    next.strokeWidth *= scale
  return next
}

export type Alignment =
  | 'left'
  | 'center'
  | 'right'
  | 'top'
  | 'middle'
  | 'bottom'

/** Aligns boxes to each other, or a single box to the canvas. */
export function alignBoxes(boxes: Box[], alignment: Alignment, canvas: Size) {
  const frame =
    boxes.length > 1
      ? unionBounds(boxes)
      : { left: 0, top: 0, right: canvas.width, bottom: canvas.height }
  return boxes.map((box) => {
    const own = boxBounds(box)
    let { x, y } = box
    if (alignment === 'left') x += frame.left - own.left
    if (alignment === 'right') x += frame.right - own.right
    if (alignment === 'center') x = (frame.left + frame.right) / 2
    if (alignment === 'top') y += frame.top - own.top
    if (alignment === 'bottom') y += frame.bottom - own.bottom
    if (alignment === 'middle') y = (frame.top + frame.bottom) / 2
    return { x, y }
  })
}
