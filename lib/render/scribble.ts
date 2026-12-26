import { scribbles } from '../editor/scribbles'
import type { ScribbleLayer } from '../editor/types'
import type { Context } from './surface'

/**
 * Draws a scribble into its box. The path is stretched before it is stroked,
 * so the line keeps the width of one pen at any size and shape.
 */
export function drawScribble(ctx: Context, layer: ScribbleLayer) {
  const { width, height, strokeWidth, flip } = layer
  const { box, strokes } = scribbles[layer.scribble]
  const [left, top, across, down] = box
  const x = (flip ? -1 : 1) * (width / across)
  const y = height / down
  const fit = new DOMMatrix([
    x,
    0,
    0,
    y,
    -x * (left + across / 2),
    -y * (top + down / 2),
  ])
  ctx.strokeStyle = layer.color
  ctx.lineWidth = strokeWidth
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const stroke of strokes) {
    const path = new Path2D()
    path.addPath(new Path2D(stroke), fit)
    ctx.stroke(path)
  }
}
