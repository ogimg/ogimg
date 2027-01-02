import { hexToRgb } from '../editor/color'
import type { Glass, Layer } from '../editor/types'
import {
  blurSurface,
  type Context,
  createSurface,
  type Surface,
} from './surface'

/** How deep a pixel is inside an outline, and which way is out. */
type Field = {
  /** In raster pixels. The deepest point is `most`. */
  depth: Float32Array
  outX: Float32Array
  outY: Float32Array
  most: number
}

const far = 1e10

/** One line of the exact distance transform by Felzenszwalb and Huttenlocher. */
function nearest(
  values: Float64Array,
  start: number,
  step: number,
  length: number,
  line: Float64Array,
  seats: Int32Array,
  edges: Float64Array,
) {
  for (let i = 0; i < length; i++) line[i] = values[start + i * step]
  let k = 0
  seats[0] = 0
  edges[0] = -far
  edges[1] = far
  for (let q = 1; q < length; q++) {
    let meet: number
    do {
      const r = seats[k]
      meet = (line[q] - line[r] + q * q - r * r) / (q - r) / 2
    } while (meet <= edges[k] && --k > -1)
    k++
    seats[k] = q
    edges[k] = meet
    edges[k + 1] = far
  }
  k = 0
  for (let q = 0; q < length; q++) {
    while (edges[k + 1] < q) k++
    const r = seats[k]
    values[start + q * step] = line[r] + (q - r) ** 2
  }
}

/** Measures any outline from its alpha, with the soft edge counted in. */
function measure(alpha: Uint8ClampedArray, width: number, height: number) {
  const size = width * height
  const squares = new Float64Array(size)
  for (let i = 0; i < size; i++) {
    const cover = alpha[i * 4 + 3] / 255
    squares[i] = cover >= 1 ? far : Math.max(0, cover - 0.5) ** 2
  }
  const longest = Math.max(width, height)
  const line = new Float64Array(longest)
  const seats = new Int32Array(longest)
  const edges = new Float64Array(longest + 1)
  for (let x = 0; x < width; x++)
    nearest(squares, x, width, height, line, seats, edges)
  for (let y = 0; y < height; y++)
    nearest(squares, y * width, 1, width, line, seats, edges)
  const depth = new Float32Array(size)
  for (let i = 0; i < size; i++) depth[i] = Math.sqrt(squares[i])
  return depth
}

/** Three quick box blurs, which round off the creases where edges meet. */
function soften(
  values: Float32Array,
  width: number,
  height: number,
  radius: number,
) {
  if (radius < 1) return values
  let from = values
  for (let pass = 0; pass < 2; pass++)
    for (const [lines, length, jump, step] of [
      [height, width, width, 1],
      [width, height, 1, width],
    ]) {
      const to = new Float32Array(from.length)
      for (let l = 0; l < lines; l++) {
        const start = l * jump
        let sum = 0
        const at = (i: number) =>
          from[start + Math.min(length - 1, Math.max(0, i)) * step]
        for (let i = -radius; i <= radius; i++) sum += at(i)
        for (let i = 0; i < length; i++) {
          to[start + i * step] = sum / (radius * 2 + 1)
          sum += at(i + radius + 1) - at(i - radius)
        }
      }
      from = to
    }
  return from
}

function fieldOf(
  alpha: Uint8ClampedArray,
  width: number,
  height: number,
  edge: number,
): Field {
  const depth = measure(alpha, width, height)
  let most = 0
  for (const value of depth) most = Math.max(most, value)
  const smooth = soften(
    depth,
    width,
    height,
    Math.round(Math.min(most, edge) * 0.16),
  )
  const outX = new Float32Array(depth.length)
  const outY = new Float32Array(depth.length)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      const dx =
        smooth[y * width + Math.min(width - 1, x + 1)] -
        smooth[y * width + Math.max(0, x - 1)]
      const dy =
        smooth[Math.min(height - 1, y + 1) * width + x] -
        smooth[Math.max(0, y - 1) * width + x]
      const length = Math.hypot(dx, dy)
      if (length < 1e-4) continue
      // Where two edges balance there is no slope, and nothing to bend.
      const sure = Math.min(1, length / 1.2) / length
      outX[i] = -dx * sure
      outY[i] = -dy * sure
    }
  return { depth, outX, outY, most }
}

/** The last few outlines. Moving or recoloring a layer does not change them. */
const fields = new Map<string, Field>()
function cachedField(key: string, make: () => Field) {
  const known = fields.get(key)
  if (known) return known
  const field = make()
  fields.set(key, field)
  for (const old of fields.keys()) {
    if (fields.size <= 24) break
    fields.delete(old)
  }
  return field
}

/** Where the light comes from: up, and a little from the left. */
const sun = { x: -0.45, y: -0.893 }

const clamp = (value: number) => Math.min(1, Math.max(0, value))

type Options = {
  layer: Layer & { glass: Glass }
  color: string
  scale: number
  /** Says what the outline depends on, apart from its size. */
  outline: string
  /** Paints the outline around the middle of the layer, in any solid color. */
  paint: (ctx: Context) => void
}

/** What is behind the layer, turned to lie straight under it. */
function behind(
  ctx: Context,
  { x, y, rotation }: Layer,
  width: number,
  height: number,
  scale: number,
) {
  const copy = createSurface(width, height)
  copy.ctx.translate(width / 2, height / 2)
  copy.ctx.rotate((-rotation * Math.PI) / 180)
  copy.ctx.translate(-x * scale, -y * scale)
  copy.ctx.drawImage(ctx.canvas, 0, 0)
  return copy.canvas
}

const pixels = (surface: Surface) => {
  const ctx = surface.getContext('2d') as Context
  return ctx.getImageData(0, 0, surface.width, surface.height)
}

/**
 * Paints a layer as liquid glass over whatever is on the canvas already. The
 * edge is a rounded rim: it bends the picture inward, more so toward the
 * outside, splits its colors a little, and catches the light on two sides.
 */
export function drawGlass(
  ctx: Context,
  { layer, color, scale, outline, paint }: Options,
) {
  const { glass } = layer
  const margin = Math.ceil(3 * scale)
  const width = Math.ceil(layer.width * scale) + margin * 2
  const height = Math.ceil(layer.height * scale) + margin * 2

  const shape = createSurface(width, height)
  shape.ctx.translate(width / 2, height / 2)
  shape.ctx.scale(scale, scale)
  paint(shape.ctx)
  const mask = pixels(shape.canvas).data

  const reach = (Math.min(layer.width, layer.height) / 2) * scale
  const wanted = reach * (0.06 + (glass.edge / 100) * 0.94)
  const key = [outline, width, height, Math.round(wanted)].join()
  const field = cachedField(key, () => fieldOf(mask, width, height, wanted))
  const edge = Math.max(1, Math.min(wanted, field.most))

  const under = behind(ctx, layer, width, height, scale)
  const source = pixels(
    blurSurface(under, (glass.frost / 100) ** 1.5 * 46 * scale),
  ).data

  const out = createSurface(width, height)
  const image = out.ctx.createImageData(width, height)
  const { data } = image
  const turn = (-layer.rotation * Math.PI) / 180
  const sunX = sun.x * Math.cos(turn) - sun.y * Math.sin(turn)
  const sunY = sun.x * Math.sin(turn) + sun.y * Math.cos(turn)
  const tint = hexToRgb(color)
  const tinted = glass.tint / 100
  const strength = (glass.bend / 100) * edge * 1.5
  // The rim is as thin as a hair on small things, and never thicker than this.
  const rim = Math.min(2.4 * scale, Math.max(1, reach * 0.06))

  /** One channel of the picture behind, between its pixels. */
  function read(x: number, y: number, channel: number) {
    const cx = Math.min(width - 1.001, Math.max(0, x))
    const cy = Math.min(height - 1.001, Math.max(0, y))
    const left = cx | 0
    const top = cy | 0
    const i = (top * width + left) * 4 + channel
    const fx = cx - left
    const fy = cy - top
    const row = width * 4
    return (
      (source[i] * (1 - fx) + source[i + 4] * fx) * (1 - fy) +
      (source[i + row] * (1 - fx) + source[i + row + 4] * fx) * fy
    )
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x
      const i = p * 4
      const cover = mask[i + 3]
      if (!cover) continue
      const depth = field.depth[p]
      const outside = clamp(1 - depth / edge)
      let red = source[i]
      let green = source[i + 1]
      let blue = source[i + 2]
      const nx = field.outX[p]
      const ny = field.outY[p]
      if (outside > 0) {
        // The slope of a quarter circle: nothing inside, steep at the rim.
        const pull = (1 - Math.sqrt(1 - outside * outside)) * strength
        red = read(x - nx * pull * 0.92, y - ny * pull * 0.92, 0)
        green = read(x - nx * pull, y - ny * pull, 1)
        blue = read(x - nx * pull * 1.08, y - ny * pull * 1.08, 2)
      }
      // Glass deepens the colors behind it, then adds a little of its own.
      const grey = red * 0.3 + green * 0.59 + blue * 0.11
      const facing = nx * sunX + ny * sunY
      const thin = clamp(1 - depth / rim)
      const line = thin * thin * (3 - 2 * thin)
      const glow = outside * outside
      const light =
        line *
          (0.16 +
            0.8 * Math.max(0, facing) ** 1.4 +
            0.5 * Math.max(0, -facing) ** 2) +
        glow * (0.2 * Math.max(0, facing) + 0.1 * Math.max(0, -facing) ** 2) +
        0.07 * (1 - y / height)
      const shade = glow * 0.1 * (1 - tinted) * (1 - Math.abs(facing))
      for (let channel = 0; channel < 3; channel++) {
        const raw = channel === 0 ? red : channel === 1 ? green : blue
        let value = grey + (raw - grey) * 1.16
        value += (tint[channel] - value) * tinted
        value *= 1 - shade
        value += (255 - value) * Math.min(1, light)
        data[i + channel] = value
      }
      data[i + 3] = cover
    }
  }
  out.ctx.putImageData(image, 0, 0)

  // The shadow alone: the outline is painted far away, where nobody sees it.
  const away = ctx.canvas.width + width * 2
  const lift = Math.min(Math.min(layer.width, layer.height), 220) ** 0.5
  ctx.save()
  ctx.shadowColor = 'rgb(8 10 32 / 0.2)'
  ctx.shadowBlur = lift * 2.6 * scale
  ctx.shadowOffsetX = away
  ctx.shadowOffsetY = lift * 0.75 * scale
  ctx.setTransform(1, 0, 0, 1, layer.x * scale - away, layer.y * scale)
  ctx.rotate((layer.rotation * Math.PI) / 180)
  ctx.drawImage(shape.canvas, -width / 2, -height / 2)
  ctx.restore()

  ctx.drawImage(
    out.canvas,
    -width / 2 / scale,
    -height / 2 / scale,
    width / scale,
    height / scale,
  )
}
