import { getAsset } from '../editor/assets'
import { hexToRgb } from '../editor/color'
import type { Backdrop, Gradient } from '../editor/types'
import { artworkAsset, drawArtwork, isArtwork } from './artwork'
import { drawField, drawTone, effectGrid, imageField } from './effects'
import { smoothstep } from './noise'
import { clearance, sampleScene } from './scenes'
import {
  blurSurface,
  type Context,
  coverCrop,
  createSurface,
  createSurfaceCache,
  type Surface,
  shrink,
} from './surface'

const cache = createSurfaceCache(40_000_000)
const lightCache = createSurfaceCache(10_000_000)

/** Where each color of a mesh gradient sits, before it is turned. */
const anchors = [
  [-0.5, -0.45],
  [0.55, -0.4],
  [0.4, 0.5],
  [-0.45, 0.5],
  [0.05, 0.02],
  [0.6, 0.1],
]

function drawMesh(
  ctx: Context,
  { stops, angle }: Gradient,
  width: number,
  height: number,
) {
  const cols = 72
  const rows = Math.max(8, Math.round((cols * height) / width))
  const { canvas, ctx: small } = createSurface(cols, rows)
  const image = small.createImageData(cols, rows)
  const turn = ((angle - 135) * Math.PI) / 180
  const points = stops.map((color, i) => {
    const [ax, ay] = anchors[i % anchors.length]
    return {
      x: ax * Math.cos(turn) - ay * Math.sin(turn),
      y: ax * Math.sin(turn) + ay * Math.cos(turn),
      // Blending squared values keeps the midpoints bright, not muddy.
      rgb: hexToRgb(color).map((c) => c * c),
    }
  })
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col / (cols - 1) - 0.5
      const y = row / (rows - 1) - 0.5
      const total = [0, 0, 0]
      let weight = 0
      for (const point of points) {
        const pull =
          1 / ((x - point.x) ** 2 + (y - point.y) ** 2 + 0.018) ** 1.7
        weight += pull
        for (let c = 0; c < 3; c++) total[c] += point.rgb[c] * pull
      }
      const at = (row * cols + col) * 4
      for (let c = 0; c < 3; c++)
        image.data[at + c] = Math.sqrt(total[c] / weight)
      image.data[at + 3] = 255
    }
  }
  small.putImageData(image, 0, 0)
  ctx.imageSmoothingQuality = 'high'
  // Overscan hides the clamped edge pixels of the small raster.
  ctx.drawImage(canvas, 1, 1, cols - 2, rows - 2, 0, 0, width, height)
}

function drawGradient(
  ctx: Context,
  gradient: Gradient,
  width: number,
  height: number,
) {
  const { type, angle, stops } = gradient
  if (type === 'mesh') return drawMesh(ctx, gradient, width, height)
  let paint: CanvasGradient
  if (type === 'radial') {
    const turn = ((angle - 90) * Math.PI) / 180
    const x = width / 2 + Math.cos(turn) * width * 0.32
    const y = height / 2 + Math.sin(turn) * height * 0.42
    paint = ctx.createRadialGradient(
      x,
      y,
      0,
      x,
      y,
      Math.hypot(width, height) * 0.72,
    )
  } else {
    const turn = ((angle - 90) * Math.PI) / 180
    const reach =
      (Math.abs(width * Math.cos(turn)) + Math.abs(height * Math.sin(turn))) / 2
    const dx = Math.cos(turn) * reach
    const dy = Math.sin(turn) * reach
    paint = ctx.createLinearGradient(
      width / 2 - dx,
      height / 2 - dy,
      width / 2 + dx,
      height / 2 + dy,
    )
  }
  stops.forEach((color, i) => {
    paint.addColorStop(stops.length > 1 ? i / (stops.length - 1) : 0, color)
  })
  ctx.fillStyle = paint
  ctx.fillRect(0, 0, width, height)
}

function drawPhoto(
  ctx: Context,
  backdrop: Backdrop,
  width: number,
  height: number,
  scale: number,
) {
  const image = getAsset(backdrop.asset)
  if (!image) return
  const crop = coverCrop(
    { width: image.naturalWidth, height: image.naturalHeight },
    width,
    height,
  )
  const photo = blurSurface(
    shrink(image, width * scale, height * scale, crop),
    backdrop.blur * scale,
  )
  if (backdrop.effect.kind === 'none') {
    ctx.drawImage(photo, 0, 0, width, height)
    return
  }
  const { cols, rows } = effectGrid(backdrop.effect, width, height)
  const cells = shrink(photo, cols, rows)
  const pixels = cells.getContext('2d')?.getImageData(0, 0, cols, rows).data
  if (!pixels) return
  const field = imageField(pixels, cols, rows, backdrop.effect)
  drawField(ctx, field, backdrop.effect, width, height)
}

/**
 * Paints a scene. An artwork keeps its own brushwork when the print style is
 * smooth. Any other style first reads its tones, then prints them.
 */
function drawScene(
  ctx: Context,
  backdrop: Backdrop,
  width: number,
  height: number,
) {
  const { scene, effect } = backdrop
  const smooth = effect.kind === 'none'
  if (!isArtwork(scene)) {
    const grid = effectGrid(
      // Smooth tones hold up at a third of the size, and load faster.
      smooth ? { ...effect, cell: Math.max(3, width / 480) } : effect,
      width,
      height,
    )
    const density = sampleScene(
      scene,
      grid.cols,
      grid.rows,
      width / height,
      backdrop,
    )
    const field = { ...grid, density }
    if (smooth) drawTone(ctx, field, effect, width, height)
    else drawField(ctx, field, effect, width, height)
    return
  }
  if (smooth) {
    if (effect.paper) {
      ctx.fillStyle = effect.paper
      ctx.fillRect(0, 0, width, height)
    }
    drawArtwork(ctx, scene, effect.ink, width, height, backdrop)
    drawClearing(ctx, backdrop.clear, effect.paper, width, height)
    return
  }
  const { canvas, ctx: proof } = createSurface(width, height)
  proof.fillStyle = '#ffffff'
  proof.fillRect(0, 0, width, height)
  drawArtwork(proof, scene, '#000000', width, height, backdrop)
  drawClearing(proof, backdrop.clear, '#ffffff', width, height)
  const { cols, rows } = effectGrid(effect, width, height)
  const pixels = shrink(canvas, cols, rows)
    .getContext('2d')
    ?.getImageData(0, 0, cols, rows).data
  if (!pixels) return
  const density = Float32Array.from(
    { length: cols * rows },
    (_, i) => 1 - pixels[i * 4] / 255,
  )
  drawField(ctx, { cols, rows, density }, effect, width, height)
}

/** Fades a picture into a color on the side that stays clear. */
function drawClearing(
  ctx: Context,
  clear: Backdrop['clear'],
  color: string,
  width: number,
  height: number,
) {
  if (clear === 'none' || !color) return
  const across = clear === 'left' || clear === 'right'
  const paint = ctx.createLinearGradient(
    0,
    0,
    across ? width : 0,
    across ? 0 : height,
  )
  const [r, g, b] = hexToRgb(color)
  for (let i = 0; i <= 16; i++) {
    const at = i / 16
    const alpha = 1 - clearance(clear, at, at)
    paint.addColorStop(at, `rgba(${r},${g},${b},${alpha})`)
  }
  ctx.fillStyle = paint
  ctx.fillRect(0, 0, width, height)
}

function drawPattern(
  ctx: Context,
  backdrop: Backdrop,
  width: number,
  height: number,
) {
  const { pattern, patternSize: size } = backdrop
  if (pattern === 'none') return
  ctx.save()
  ctx.globalAlpha = backdrop.patternOpacity / 100
  ctx.fillStyle = backdrop.patternColor
  ctx.strokeStyle = backdrop.patternColor
  ctx.lineWidth = 1
  const cols = Math.ceil(width / size / 2)
  const rows = Math.ceil(height / size / 2)
  const cx = width / 2
  const cy = height / 2
  ctx.beginPath()
  if (pattern === 'dots') {
    const radius = Math.max(0.9, size * 0.052)
    for (let row = -rows; row <= rows; row++) {
      for (let col = -cols; col <= cols; col++) {
        const x = cx + col * size
        const y = cy + row * size
        ctx.moveTo(x + radius, y)
        ctx.arc(x, y, radius, 0, Math.PI * 2)
      }
    }
    ctx.fill()
  } else if (pattern === 'grid') {
    for (let col = -cols; col <= cols; col++) {
      ctx.moveTo(cx + col * size, 0)
      ctx.lineTo(cx + col * size, height)
    }
    for (let row = -rows; row <= rows; row++) {
      ctx.moveTo(0, cy + row * size)
      ctx.lineTo(width, cy + row * size)
    }
    ctx.stroke()
  } else if (pattern === 'lines') {
    for (let x = -height; x < width; x += size * 0.7) {
      ctx.moveTo(x, height)
      ctx.lineTo(x + height, 0)
    }
    ctx.stroke()
  } else if (pattern === 'cross') {
    const arm = size * 0.13
    for (let row = -rows; row <= rows; row++) {
      for (let col = -cols; col <= cols; col++) {
        const x = cx + col * size
        const y = cy + row * size
        ctx.moveTo(x - arm, y)
        ctx.lineTo(x + arm, y)
        ctx.moveTo(x, y - arm)
        ctx.lineTo(x, y + arm)
      }
    }
    ctx.stroke()
  } else {
    const x = Math.round(width * 0.06)
    const y = Math.round(x * 0.95)
    for (const at of [x, width - x]) {
      ctx.moveTo(at, 0)
      ctx.lineTo(at, height)
    }
    for (const at of [y, height - y]) {
      ctx.moveTo(0, at)
      ctx.lineTo(width, at)
    }
    ctx.stroke()
    const node = 3.5
    for (const nx of [x, width - x])
      for (const ny of [y, height - y])
        ctx.fillRect(nx - node, ny - node, node * 2, node * 2)
  }
  ctx.restore()
}

let grainTile: Surface | undefined

function drawGrain(
  ctx: Context,
  amount: number,
  width: number,
  height: number,
) {
  if (!amount) return
  if (!grainTile) {
    const { canvas, ctx: tile } = createSurface(256, 256)
    const image = tile.createImageData(256, 256)
    // Seeded, so the preview and the export share the same speckles.
    let seed = 173
    for (let i = 0; i < image.data.length; i += 4) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      image.data.fill(seed >>> 24, i, i + 3)
      image.data[i + 3] = 255
    }
    tile.putImageData(image, 0, 0)
    grainTile = canvas
  }
  const pattern = ctx.createPattern(grainTile, 'repeat')
  if (!pattern) return
  ctx.save()
  ctx.globalAlpha = (amount / 100) * 0.55
  ctx.globalCompositeOperation = 'overlay'
  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

function drawVignette(
  ctx: Context,
  amount: number,
  width: number,
  height: number,
) {
  if (!amount) return
  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.scale(width / 2, height / 2)
  const paint = ctx.createRadialGradient(0, 0, 0.35, 0, 0, 1.42)
  for (let i = 0; i <= 6; i++) {
    const at = i / 6
    paint.addColorStop(
      at,
      `rgba(4,4,12,${(amount / 100) * smoothstep(0, 1, at)})`,
    )
  }
  ctx.fillStyle = paint
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

/** The picture a backdrop needs before it can be painted, if any. */
export const backdropAsset = ({ kind, asset, scene }: Backdrop) =>
  kind === 'image' ? asset : kind === 'scene' ? artworkAsset(scene) : ''

export function drawBackdrop(
  ctx: Context,
  backdrop: Backdrop,
  width: number,
  height: number,
  scale: number,
) {
  const { light, lightOpacity, ...look } = backdrop
  const asset = backdropAsset(backdrop)
  const ready = !asset || Boolean(getAsset(asset))
  const key = [width, height, scale, ready, JSON.stringify(look)].join('|')
  const raster = cache(key, () => {
    const { canvas, ctx: paint } = createSurface(width * scale, height * scale)
    paint.scale(canvas.width / width, canvas.height / height)
    if (backdrop.kind === 'solid') {
      paint.fillStyle = backdrop.color
      paint.fillRect(0, 0, width, height)
    } else if (backdrop.kind === 'gradient') {
      drawGradient(paint, backdrop.gradient, width, height)
    } else if (backdrop.kind === 'image') {
      drawPhoto(paint, backdrop, width, height, scale)
      drawClearing(paint, backdrop.clear, backdrop.color, width, height)
    } else if (backdrop.kind === 'scene') {
      drawScene(paint, backdrop, width, height)
    }
    drawPattern(paint, backdrop, width, height)
    if (backdrop.kind !== 'none') {
      drawGrain(paint, backdrop.grain, width, height)
      drawVignette(paint, backdrop.vignette, width, height)
    }
    return canvas
  })
  ctx.drawImage(raster, 0, 0, width, height)
}

function paintLight(kind: Backdrop['light'], width: number, height: number) {
  const { canvas, ctx } = createSurface(width / 4, height / 4)
  const w = canvas.width
  const h = canvas.height
  if (kind === 'glow') {
    const paint = ctx.createRadialGradient(
      w * 0.08,
      -h * 0.1,
      0,
      w * 0.08,
      -h * 0.1,
      w * 0.95,
    )
    for (let i = 0; i <= 8; i++)
      paint.addColorStop(
        i / 8,
        `rgba(255,246,228,${(1 - smoothstep(0, 1, i / 8)) * 0.95})`,
      )
    ctx.fillStyle = paint
    ctx.fillRect(0, 0, w, h)
    return canvas
  }
  ctx.fillStyle = '#0a0a18'
  if (kind === 'leaves') {
    let seed = 11
    const random = () => {
      seed = (Math.imul(1103515245, seed) + 12345) >>> 0
      return (seed >>> 8) / 0xffffff
    }
    for (let i = 0; i < 120; i++) {
      const along = random() ** 0.8
      ctx.save()
      ctx.translate(
        w * (1.04 - along * 0.72 * random()),
        h * (random() * 1.1 - 0.05) * (0.35 + along * 0.65),
      )
      ctx.rotate(random() * 1.3 + 0.4)
      ctx.globalAlpha = 0.45 + random() * 0.4
      ctx.beginPath()
      ctx.ellipse(
        0,
        0,
        h * (0.05 + random() * 0.07),
        h * 0.02,
        0,
        0,
        Math.PI * 2,
      )
      ctx.fill()
      ctx.restore()
    }
    return blurSurface(canvas, h * 0.014)
  }
  // Fill with shade, then cut out the light that falls through.
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'destination-out'
  ctx.transform(1, 0.16, -0.42, 1, w * 0.3, -h * 0.1)
  if (kind === 'blinds') {
    for (let i = -4; i < 22; i++)
      ctx.fillRect(-w * 0.1, i * h * 0.075, w * 0.86, h * 0.044)
  } else {
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 3; col++)
        ctx.fillRect(
          w * (0.02 + col * 0.2),
          h * (0.08 + row * 0.35),
          w * 0.18,
          h * 0.32,
        )
  }
  return blurSurface(canvas, h * 0.022)
}

/** Light and shadow falling over the whole composition. */
export function drawLight(
  ctx: Context,
  { light, lightOpacity }: Backdrop,
  width: number,
  height: number,
) {
  if (light === 'none' || !lightOpacity) return
  const raster = lightCache(`${light}|${width}|${height}`, () =>
    paintLight(light, width, height),
  )
  ctx.save()
  ctx.globalAlpha = (lightOpacity / 100) * (light === 'glow' ? 1 : 0.8)
  ctx.globalCompositeOperation = light === 'glow' ? 'screen' : 'multiply'
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(raster, 0, 0, width, height)
  ctx.restore()
}
