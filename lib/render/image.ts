import { frameInsets } from '../editor/frames'
import type { ImageLayer } from '../editor/types'
import { drawField, effectGrid, imageField } from './effects'
import {
  blurSurface,
  type Context,
  coverCrop,
  createSurface,
  createSurfaceCache,
  type Surface,
  shrink,
} from './surface'
import { tiltSurface } from './tilt'

const cache = createSurfaceCache(48_000_000)

function adjust(ctx: Context, layer: ImageLayer) {
  const { brightness, contrast, saturation } = layer
  if (brightness === 100 && contrast === 100 && saturation === 100) return
  const { width, height } = ctx.canvas
  const image = ctx.getImageData(0, 0, width, height)
  const { data } = image
  const gain = brightness / 100
  const slope = contrast / 100
  const curve = Uint8ClampedArray.from(
    { length: 256 },
    (_, tone) => (tone * gain - 128) * slope + 128,
  )
  const color = saturation / 100
  for (let i = 0; i < data.length; i += 4) {
    const r = curve[data[i]]
    const g = curve[data[i + 1]]
    const b = curve[data[i + 2]]
    const grey = 0.2126 * r + 0.7152 * g + 0.0722 * b
    data[i] = grey + (r - grey) * color
    data[i + 1] = grey + (g - grey) * color
    data[i + 2] = grey + (b - grey) * color
  }
  ctx.putImageData(image, 0, 0)
}

/** The picture itself: cropped, adjusted and printed with any effect. */
function drawPicture(
  layer: ImageLayer,
  image: HTMLImageElement,
  width: number,
  height: number,
  scale: number,
): Surface {
  const w = Math.max(1, width * scale)
  const h = Math.max(1, height * scale)
  const crop = coverCrop(
    { width: image.naturalWidth, height: image.naturalHeight },
    width,
    height,
  )
  const picture = createSurface(w, h)
  const { ctx } = picture
  if (layer.flip) {
    ctx.translate(picture.canvas.width, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(
    shrink(image, picture.canvas.width, picture.canvas.height, crop),
    0,
    0,
  )
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  adjust(ctx, layer)
  const soft = blurSurface(picture.canvas, layer.blur * scale)
  if (layer.ink) {
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = layer.ink
    ctx.fillRect(0, 0, picture.canvas.width, picture.canvas.height)
    return picture.canvas
  }
  if (layer.effect.kind === 'none') return soft

  const { cols, rows } = effectGrid(layer.effect, width, height)
  const cells = shrink(soft, cols, rows)
  const pixels = cells.getContext('2d')?.getImageData(0, 0, cols, rows).data
  if (!pixels) return soft
  const printed = createSurface(w, h)
  printed.ctx.scale(
    printed.canvas.width / width,
    printed.canvas.height / height,
  )
  const field = imageField(pixels, cols, rows, layer.effect)
  drawField(printed.ctx, field, layer.effect, width, height)
  return printed.canvas
}

const body = { light: '#ffffff', dark: '#161619' }

const inside = (radius: number, width: number, height: number) =>
  Math.min(radius, width / 2, height / 2)

function drawFramed(ctx: Context, layer: ImageLayer, picture: Surface) {
  const { width, height, frame } = layer
  const inset = frameInsets(layer)
  const paper = body[layer.frameTheme]
  const innerWidth = width - inset.left - inset.right
  const innerHeight = Math.max(1, height - inset.top - inset.bottom)
  const radius = inside(layer.radius, width, height)

  if (frame === 'fan') {
    for (const [angle, alpha] of [
      [-7, 0.45],
      [-3.5, 0.75],
    ]) {
      ctx.save()
      ctx.translate(width / 2, height / 2)
      ctx.rotate((angle * Math.PI) / 180)
      ctx.globalAlpha = alpha
      ctx.fillStyle = paper
      ctx.beginPath()
      ctx.roundRect(-width / 2, -height / 2, width, height, radius)
      ctx.fill()
      ctx.restore()
    }
  }
  if (frame === 'stack') {
    for (const [step, alpha] of [
      [2, 0.4],
      [1, 0.7],
    ]) {
      const side = width * 0.042 * step
      ctx.globalAlpha = alpha
      ctx.fillStyle = paper
      ctx.beginPath()
      ctx.roundRect(
        side,
        inset.top - (inset.top / 2) * step,
        width - side * 2,
        height * 0.5,
        radius,
      )
      ctx.fill()
      ctx.globalAlpha = 1
    }
  }

  ctx.save()
  if (frame === 'card' || frame === 'glass') {
    ctx.beginPath()
    ctx.roundRect(
      0,
      0,
      width,
      height,
      inside(radius + layer.edge, width, height),
    )
    if (frame === 'glass') {
      const tone = layer.frameTheme === 'light' ? '255,255,255' : '14,14,18'
      ctx.fillStyle = `rgba(${tone},${layer.edgeOpacity / 100})`
      ctx.fill()
      // A brighter rim catches the light, so the border reads as glass.
      ctx.strokeStyle = `rgba(255,255,255,${0.12 + layer.edgeOpacity / 400})`
      ctx.lineWidth = Math.max(0.75, layer.edge * 0.07)
      ctx.stroke()
    } else {
      ctx.fillStyle = paper
      ctx.fill()
    }
    ctx.beginPath()
    ctx.roundRect(
      inset.left,
      inset.top,
      innerWidth,
      innerHeight,
      inside(radius, innerWidth, innerHeight),
    )
  } else {
    ctx.beginPath()
    ctx.roundRect(0, inset.top, width, height - inset.top, radius)
  }
  ctx.clip()
  ctx.drawImage(picture, inset.left, inset.top, innerWidth, innerHeight)
  ctx.restore()

  if (layer.border > 0) {
    const top = frame === 'stack' ? inset.top : 0
    const half = layer.border / 2
    ctx.strokeStyle = layer.borderColor
    ctx.lineWidth = layer.border
    ctx.beginPath()
    ctx.roundRect(
      half,
      top + half,
      width - layer.border,
      height - top - layer.border,
      Math.max(0, radius - half),
    )
    ctx.stroke()
  }
}

/** Room for shadows and tilted corners, in canvas pixels. */
function rasterMargin(layer: ImageLayer) {
  const { width, height } = layer
  const depth = Math.max(width, height)
  const tilt = (Math.abs(layer.tiltX) + Math.abs(layer.tiltY)) / 45
  const fan = layer.frame === 'fan' ? depth * 0.1 : 0
  return Math.ceil(shadowSize(layer) * 2 + tilt * depth * 0.32 + fan + 4)
}

const shadowSize = ({ shadow, width }: ImageLayer) =>
  shadow * 0.9 * Math.min(1.6, Math.max(0.35, width / 720))

function rasterize(layer: ImageLayer, image: HTMLImageElement, scale: number) {
  const { width, height } = layer
  const inset = frameInsets(layer)
  const picture = drawPicture(
    layer,
    image,
    width - inset.left - inset.right,
    Math.max(1, height - inset.top - inset.bottom),
    scale,
  )
  const margin = rasterMargin(layer)
  const flat = createSurface(
    (width + margin * 2) * scale,
    (height + margin * 2) * scale,
  )
  flat.ctx.scale(scale, scale)
  flat.ctx.translate(margin, margin)
  drawFramed(flat.ctx, layer, picture)
  const solid =
    layer.tiltX || layer.tiltY
      ? tiltSurface(flat.canvas, layer.tiltX, layer.tiltY, 0)
      : flat.canvas
  if (!layer.shadow) return solid

  const output = createSurface(solid.width, solid.height)
  const { ctx } = output
  const size = shadowSize(layer) * scale
  const strength = 0.14 + (layer.shadow / 100) * 0.34
  // Cast the shadows from off canvas, so see-through frames paint only once.
  const away = solid.width * 2
  ctx.save()
  ctx.shadowOffsetX = away
  // A tight contact shadow under a wide, soft one.
  for (const [alpha, blur, drop] of [
    [0.5, 0.28, 0.08],
    [1, 1.5, 0.52],
  ]) {
    ctx.shadowColor = `rgba(8,8,24,${strength * alpha})`
    ctx.shadowBlur = size * blur
    ctx.shadowOffsetY = size * drop
    ctx.drawImage(solid, -away, 0)
  }
  ctx.restore()
  ctx.drawImage(solid, 0, 0)
  return output.canvas
}

export function drawImageLayer(
  ctx: Context,
  layer: ImageLayer,
  image: HTMLImageElement,
  scale: number,
) {
  // Position, rotation and opacity are applied live, so moving stays cheap.
  const { id, name, x, y, rotation, opacity, hidden, locked, ...look } = layer
  const key = `${scale}|${JSON.stringify(look)}`
  const raster = cache(key, () => rasterize(layer, image, scale))
  const margin = rasterMargin(layer)
  ctx.drawImage(
    raster,
    -layer.width / 2 - margin,
    -layer.height / 2 - margin,
    layer.width + margin * 2,
    layer.height + margin * 2,
  )
}
