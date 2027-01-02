import {
  angleTo,
  boundsToBox,
  type Handle,
  resizeBox,
  rotate,
  scaleLayer,
  settleAngle,
  unionBounds,
} from '@/lib/editor/geometry'
import type { Layer, Point, ShapeLayer, TextLayer } from '@/lib/editor/types'
import { layoutText } from '@/lib/render/text'

type Modifiers = { shift: boolean; alt: boolean }

export const isSegment = (layer: Layer): layer is ShapeLayer =>
  layer.type === 'shape' && (layer.shape === 'line' || layer.shape === 'arrow')

/** Handles that make sense for a layer. */
export function layerHandles(layer: Layer): Handle[] {
  const sides: Handle[] = [
    { x: -1, y: 0 },
    { x: 1, y: 0 },
  ]
  const corners: Handle[] = [
    { x: -1, y: -1 },
    { x: 1, y: -1 },
    { x: 1, y: 1 },
    { x: -1, y: 1 },
  ]
  if (isSegment(layer)) return sides
  if (layer.type === 'text') return [...sides, ...corners]
  if (layer.type === 'mark' || layer.type === 'step' || layer.type === 'draw')
    return corners
  return [...sides, { x: 0, y: -1 }, { x: 0, y: 1 }, ...corners]
}

/** Moves one end of a line. The other end stays where it is. */
function resizeSegment(
  layer: ShapeLayer,
  handle: Handle,
  pointer: Point,
  { shift }: Modifiers,
): ShapeLayer {
  const offset = rotate(
    { x: (-handle.x * layer.width) / 2, y: 0 },
    layer.rotation,
  )
  const fixed = { x: layer.x + offset.x, y: layer.y + offset.y }
  const dx = (pointer.x - fixed.x) * handle.x
  const dy = (pointer.y - fixed.y) * handle.x
  const width = Math.max(layer.strokeWidth * 2, Math.hypot(dx, dy))
  const rotation = settleAngle((Math.atan2(dy, dx) * 180) / Math.PI, shift)
  const half = rotate({ x: (handle.x * width) / 2, y: 0 }, rotation)
  return { ...layer, width, rotation, x: fixed.x + half.x, y: fixed.y + half.y }
}

function resizeText(
  layer: TextLayer,
  handle: Handle,
  pointer: Point,
  { alt }: Modifiers,
): TextLayer {
  if (handle.y) {
    // A corner scales the type itself.
    const box = resizeBox(layer, handle, pointer, {
      keepRatio: true,
      fromCenter: alt,
      min: 10,
    })
    return { ...layer, ...box, size: (layer.size * box.width) / layer.width }
  }
  // A side sets the line length and lets the text wrap.
  const box = resizeBox(layer, handle, pointer, {
    fromCenter: alt,
    min: layer.size,
  })
  const next: TextLayer = { ...layer, ...box, sizing: 'wrap' }
  const { height } = layoutText(next)
  const drop = rotate({ x: 0, y: (height - layer.height) / 2 }, layer.rotation)
  return { ...next, height, x: box.x + drop.x, y: box.y + drop.y }
}

export function resizeLayer(
  layer: Layer,
  handle: Handle,
  pointer: Point,
  keys: Modifiers,
): Layer {
  if (isSegment(layer)) return resizeSegment(layer, handle, pointer, keys)
  if (layer.type === 'text') return resizeText(layer, handle, pointer, keys)
  const locked =
    layer.type === 'mark' || layer.type === 'step' || layer.type === 'draw'
  // Pictures and scribbles keep their shape from a corner. Shift frees them.
  const keepRatio =
    locked ||
    (layer.type === 'image' || layer.type === 'scribble'
      ? !keys.shift
      : keys.shift)
  const box = resizeBox(layer, handle, pointer, {
    keepRatio,
    fromCenter: keys.alt,
    min: layer.type === 'image' ? 40 : 10,
  })
  // A pen gets thicker with the whole drawing, not when it is stretched.
  if (layer.type === 'scribble' && keepRatio && handle.x && handle.y) {
    const scale = box.width / layer.width
    return { ...layer, ...box, strokeWidth: layer.strokeWidth * scale }
  }
  if (layer.type === 'draw') {
    const scale = box.width / layer.width
    return { ...layer, ...box, strokeWidth: layer.strokeWidth * scale }
  }
  return { ...layer, ...box }
}

/** Scales several layers together from one corner of their shared box. */
export function resizeGroup(layers: Layer[], handle: Handle, pointer: Point) {
  const box = boundsToBox(unionBounds(layers))
  const next = resizeBox(box, handle, pointer, { keepRatio: true, min: 24 })
  const origin = {
    x: box.x - (handle.x * box.width) / 2,
    y: box.y - (handle.y * box.height) / 2,
  }
  return layers.map((layer) =>
    scaleLayer(layer, origin, next.width / box.width),
  )
}

export function rotateLayers(
  layers: Layer[],
  center: Point,
  from: Point,
  to: Point,
  coarse: boolean,
) {
  const turn = angleTo(center, to) - angleTo(center, from)
  // Settle on the first layer's angle, then turn the rest by the same amount.
  const settled = settleAngle(layers[0].rotation + turn, coarse)
  const delta = settled - layers[0].rotation
  return layers.map((layer) => {
    const offset = rotate(
      { x: layer.x - center.x, y: layer.y - center.y },
      delta,
    )
    return {
      ...layer,
      x: center.x + offset.x,
      y: center.y + offset.y,
      rotation: settleAngle(layer.rotation + delta),
    }
  })
}
