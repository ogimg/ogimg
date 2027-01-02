import { getAsset, loadAssets } from '../editor/assets'
import { hexToRgb, readableInk } from '../editor/color'
import { canBeGlass } from '../editor/glass'
import type {
  Design,
  DrawLayer,
  Layer,
  RedactLayer,
  ShapeLayer,
  StepLayer,
} from '../editor/types'
import { fontFamily } from '../fonts'
import { backdropAsset, drawBackdrop } from './backdrop'
import { drawGlass } from './glass'
import { drawImageLayer } from './image'
import { drawLight } from './light'
import { drawMark } from './marks'
import { drawScribble } from './scribble'
import { blurSurface, type Context, createSurface, shrink } from './surface'
import { drawText, fitDesign, loadFonts } from './text'

function drawShape(ctx: Context, layer: ShapeLayer, scale: number) {
  const { width, height, shape, strokeWidth } = layer
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (layer.dashed) ctx.setLineDash([strokeWidth * 0.1, strokeWidth * 2.2])
  ctx.lineWidth = strokeWidth
  ctx.strokeStyle = layer.stroke || 'transparent'

  if (shape === 'line' || shape === 'arrow') {
    const head = Math.min(width * 0.5, strokeWidth * 3.4)
    const end = width / 2 - strokeWidth / 2
    ctx.beginPath()
    ctx.moveTo(-width / 2 + strokeWidth / 2, 0)
    ctx.lineTo(end, 0)
    ctx.stroke()
    if (shape === 'arrow') {
      ctx.setLineDash([])
      ctx.beginPath()
      ctx.moveTo(end - head, -head * 0.82)
      ctx.lineTo(end, 0)
      ctx.lineTo(end - head, head * 0.82)
      ctx.stroke()
    }
    return
  }

  const inset = layer.stroke ? strokeWidth / 2 : 0
  const w = Math.max(1, width - inset * 2)
  const h = Math.max(1, height - inset * 2)
  ctx.beginPath()
  if (shape === 'ellipse') ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2)
  else ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(layer.radius, w / 2, h / 2))
  if (layer.fill) {
    ctx.save()
    if (layer.shadow) {
      // Small things cast small shadows. Shadows ignore the canvas scale.
      const reach = Math.min(height, 160) ** 0.5 * layer.shadow * 0.11
      ctx.shadowColor = `rgb(8 8 28 / ${0.1 + layer.shadow * 0.0026})`
      ctx.shadowBlur = reach * 1.7 * scale
      ctx.shadowOffsetY = reach * 0.5 * scale
    }
    ctx.fillStyle = layer.fill
    ctx.fill()
    ctx.restore()
  }
  if (layer.stroke && strokeWidth) ctx.stroke()
}

/** The space under a line, strongest at its highest point. */
function drawArea(
  ctx: Context,
  points: { x: number; y: number }[],
  color: string,
  bottom: number,
) {
  const top = Math.min(...points.map(({ y }) => y))
  const [r, g, b] = hexToRgb(color)
  const paint = ctx.createLinearGradient(0, top, 0, Math.max(top + 1, bottom))
  paint.addColorStop(0, `rgba(${r},${g},${b},0.3)`)
  paint.addColorStop(1, `rgba(${r},${g},${b},0)`)
  ctx.fillStyle = paint
  ctx.beginPath()
  ctx.moveTo(points[0].x, bottom)
  for (const { x, y } of points) ctx.lineTo(x, y)
  ctx.lineTo(points[points.length - 1].x, bottom)
  ctx.fill()
}

function drawStroke(ctx: Context, layer: DrawLayer) {
  const points = layer.points.map(({ x, y }) => ({
    x: (x - 0.5) * layer.width,
    y: (y - 0.5) * layer.height,
  }))
  if (!points.length) return
  if (layer.area) drawArea(ctx, points, layer.area, layer.height / 2)
  ctx.strokeStyle = layer.color
  ctx.lineWidth = layer.strokeWidth
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (layer.highlighter) {
    ctx.globalAlpha *= 0.55
    ctx.globalCompositeOperation = 'multiply'
  }
  ctx.beginPath()
  ctx.moveTo(points[0].x, points[0].y)
  // Curving through midpoints smooths the raw pointer samples.
  for (let i = 1; i < points.length - 1; i++) {
    const next = points[i + 1]
    ctx.quadraticCurveTo(
      points[i].x,
      points[i].y,
      (points[i].x + next.x) / 2,
      (points[i].y + next.y) / 2,
    )
  }
  const last = points[points.length - 1]
  ctx.lineTo(last.x + 0.01, last.y)
  ctx.stroke()
}

function drawStep(ctx: Context, { width, value, color }: StepLayer) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(0, 0, width / 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = readableInk(color)
  ctx.lineWidth = width * 0.05
  ctx.beginPath()
  ctx.arc(0, 0, width * 0.42, 0, Math.PI * 2)
  ctx.globalAlpha *= 0.35
  ctx.stroke()
  ctx.globalAlpha /= 0.35
  ctx.fillStyle = readableInk(color)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
  ctx.font = `650 ${width * (value > 9 ? 0.42 : 0.5)}px ${fontFamily('host')}`
  ctx.fillText(String(value), 0, width * 0.03)
}

/** Hides whatever has already been painted underneath. */
function drawRedact(ctx: Context, layer: RedactLayer, scale: number) {
  const { width, height, amount } = layer
  const { canvas, ctx: copy } = createSurface(width * scale, height * scale)
  copy.translate(canvas.width / 2, canvas.height / 2)
  copy.rotate((-layer.rotation * Math.PI) / 180)
  copy.translate(-layer.x * scale, -layer.y * scale)
  copy.drawImage(ctx.canvas, 0, 0)
  ctx.beginPath()
  ctx.roundRect(
    -width / 2,
    -height / 2,
    width,
    height,
    Math.min(layer.radius, width / 2, height / 2),
  )
  ctx.clip()
  if (layer.mode === 'pixelate') {
    ctx.imageSmoothingEnabled = false
    const cells = shrink(canvas, width / amount, height / amount)
    ctx.drawImage(cells, -width / 2, -height / 2, width, height)
    ctx.imageSmoothingEnabled = true
    return
  }
  ctx.drawImage(
    blurSurface(canvas, amount * scale),
    -width / 2,
    -height / 2,
    width,
    height,
  )
}

/** The outline of a layer in one solid color, without a shadow of its own. */
function drawOutline(ctx: Context, layer: Layer, scale: number) {
  const color = '#000000'
  if (layer.type === 'mark')
    drawMark(ctx, layer, layer.width, layer.height, color)
  if (layer.type === 'text') drawText(ctx, { ...layer, color, fill: '' })
  if (layer.type === 'shape')
    drawShape(ctx, { ...layer, fill: color, stroke: '', shadow: 0 }, 1)
  if (layer.type === 'image') {
    const image = getAsset(layer.asset)
    if (image) drawImageLayer(ctx, { ...layer, ink: color }, image, scale)
  }
}

/** Everything but the size that decides what an outline looks like. */
function outlineOf(layer: Layer) {
  switch (layer.type) {
    case 'shape':
      return [layer.shape, layer.radius]
    case 'mark':
      return [layer.mark, layer.paths]
    case 'text':
      return [
        layer.text,
        layer.font,
        layer.weight,
        layer.italic,
        layer.size,
        layer.tracking,
        layer.lineHeight,
        layer.align,
      ]
    case 'image':
      return [layer.asset, layer.flip, layer.radius]
    default:
      return []
  }
}

function drawAsGlass(ctx: Context, layer: Layer, scale: number) {
  const { glass } = layer
  if (!glass || !canBeGlass(layer)) return false
  // The outline of a logo is known once its file is here.
  if (layer.type === 'image' && !getAsset(layer.asset)) return true
  const own =
    layer.type === 'shape'
      ? layer.fill
      : layer.type === 'image'
        ? layer.ink
        : layer.color
  drawGlass(ctx, {
    layer: { ...layer, glass },
    color: own || '#ffffff',
    scale,
    outline: outlineOf(layer).join(),
    paint: (shape) => drawOutline(shape, layer, scale),
  })
  return true
}

function drawLayer(ctx: Context, layer: Layer, scale: number) {
  ctx.save()
  ctx.translate(layer.x, layer.y)
  ctx.rotate((layer.rotation * Math.PI) / 180)
  ctx.globalAlpha = layer.opacity / 100
  if (drawAsGlass(ctx, layer, scale)) {
    ctx.restore()
    return
  }
  switch (layer.type) {
    case 'text':
      drawText(ctx, layer)
      break
    case 'image': {
      const image = getAsset(layer.asset)
      if (image) drawImageLayer(ctx, layer, image, scale)
      break
    }
    case 'shape':
      drawShape(ctx, layer, scale)
      break
    case 'draw':
      drawStroke(ctx, layer)
      break
    case 'mark':
      drawMark(ctx, layer, layer.width, layer.height, layer.color)
      break
    case 'scribble':
      drawScribble(ctx, layer)
      break
    case 'step':
      drawStep(ctx, layer)
      break
    case 'redact':
      drawRedact(ctx, layer, scale)
      break
  }
  ctx.restore()
}

type RenderOptions = {
  /** Raster pixels per canvas pixel. */
  scale?: number
  /** A layer to leave out, for example while its text is being edited. */
  skip?: string | null
}

/** Paints a design. The same code draws thumbnails, the canvas and exports. */
export function renderDesign(
  ctx: Context,
  design: Design,
  { scale = 1, skip = null }: RenderOptions = {},
) {
  const { width, height, backdrop } = design
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.scale(scale, scale)
  drawBackdrop(ctx, backdrop, width, height, scale)
  for (const layer of design.layers) {
    if (layer.hidden || layer.id === skip) continue
    drawLayer(ctx, layer, scale)
  }
  drawLight(ctx, backdrop, width, height)
}

/** The pictures a design is painted with. */
export const assetsOf = ({ backdrop, layers }: Design) =>
  [
    backdropAsset(backdrop),
    ...layers.map((layer) => (layer.type === 'image' ? layer.asset : '')),
  ].filter(Boolean)

/** Loads the fonts and images a design needs, then measures its text. */
export async function prepareDesign(design: Design): Promise<Design> {
  await Promise.all([loadFonts(design), loadAssets(assetsOf(design))])
  return fitDesign(design)
}
