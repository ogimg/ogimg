import type { Backdrop, LightId } from '../editor/types'
import { fbm, smoothstep } from './noise'
import {
  blurSurface,
  type Context,
  createSurface,
  createSurfaceCache,
  type Surface,
} from './surface'

const cache = createSurfaceCache(10_000_000)

/** Some lights add brightness. The others are shade with light cut out. */
const bright: LightId[] = ['glow', 'beam', 'water']

type Painter = (ctx: Context, w: number, h: number) => number

/** Fills with shade, then cuts out the light that falls through `holes`. */
const through =
  (holes: Painter): Painter =>
  (ctx, w, h) => {
    ctx.fillStyle = '#0a0a18'
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.transform(1, 0.16, -0.42, 1, w * 0.3, -h * 0.1)
    return holes(ctx, w, h)
  }

/** Each one paints at a quarter of the size and returns how soft it is. */
const lights: Record<Exclude<LightId, 'none'>, Painter> = {
  glow(ctx, w, h) {
    const x = w * 0.08
    const y = -h * 0.1
    const paint = ctx.createRadialGradient(x, y, 0, x, y, w * 0.95)
    for (let i = 0; i <= 8; i++)
      paint.addColorStop(
        i / 8,
        `rgba(255,246,228,${(1 - smoothstep(0, 1, i / 8)) * 0.95})`,
      )
    ctx.fillStyle = paint
    ctx.fillRect(0, 0, w, h)
    return 0
  },

  leaves(ctx, w, h) {
    ctx.fillStyle = '#0a0a18'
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
      const long = h * (0.05 + random() * 0.07)
      ctx.ellipse(0, 0, long, h * 0.02, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    return h * 0.014
  },

  blinds: through((ctx, w, h) => {
    for (let i = -4; i < 22; i++)
      ctx.fillRect(-w * 0.1, i * h * 0.075, w * 0.86, h * 0.044)
    return h * 0.022
  }),

  window: through((ctx, w, h) => {
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 3; col++)
        ctx.fillRect(
          w * (0.02 + col * 0.2),
          h * (0.08 + row * 0.35),
          w * 0.18,
          h * 0.32,
        )
    return h * 0.022
  }),

  /** Two tall windows with round tops. */
  arch: through((ctx, w, h) => {
    const wide = w * 0.23
    for (const x of [w * 0.02, w * 0.3]) {
      ctx.beginPath()
      ctx.moveTo(x, h * 1.3)
      ctx.lineTo(x, h * 0.34)
      ctx.arc(x + wide / 2, h * 0.34, wide / 2, Math.PI, 0)
      ctx.lineTo(x + wide, h * 1.3)
      ctx.fill()
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#0a0a18'
    for (const x of [w * 0.02, w * 0.3]) {
      ctx.fillRect(x + wide / 2 - w * 0.006, 0, w * 0.012, h * 1.3)
      ctx.fillRect(x, h * 0.62, wide, h * 0.024)
    }
    return h * 0.018
  }),

  /** Shafts of light from the top right corner. */
  beam(ctx, w, h) {
    ctx.translate(w * 0.98, -h * 0.14)
    const reach = Math.hypot(w, h) * 1.2
    const shafts = [
      [1.62, 0.1, 0.5],
      [1.86, 0.15, 0.85],
      [2.16, 0.07, 0.45],
      [2.36, 0.18, 0.7],
      [2.72, 0.09, 0.4],
    ]
    for (const [angle, spread, alpha] of shafts) {
      const paint = ctx.createRadialGradient(0, 0, 0, 0, 0, reach)
      paint.addColorStop(0, `rgba(255,248,232,${alpha})`)
      paint.addColorStop(1, 'rgba(255,248,232,0)')
      ctx.fillStyle = paint
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, reach, angle - spread / 2, angle + spread / 2)
      ctx.fill()
    }
    return h * 0.035
  },

  /** The net of light that moves on the floor of a pool. */
  water(ctx, w, h) {
    const image = ctx.createImageData(w, h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = (x / h) * 3.4
        const v = (y / h) * 3.4
        const bend = fbm(u * 0.9 + 3, v * 0.9, 3) * 1.5
        const wide = cellEdge(u + bend, v - bend)
        const fine = cellEdge(u * 1.9 - bend + 7, v * 1.9 + bend)
        const light = (1 - wide) ** 7 * 0.95 + (1 - fine) ** 9 * 0.4
        const at = (y * w + x) * 4
        image.data[at] = 240
        image.data[at + 1] = 250
        image.data[at + 2] = 255
        image.data[at + 3] = Math.min(1, light) * 245
      }
    }
    ctx.putImageData(image, 0, 0)
    return h * 0.008
  },
}

const hash = (x: number, y: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return value - Math.floor(value)
}

/** How far a point is from the border between two cells. 0 is on it. */
function cellEdge(x: number, y: number) {
  const col = Math.floor(x)
  const row = Math.floor(y)
  let first = 9
  let second = 9
  for (let r = row - 1; r <= row + 1; r++) {
    for (let c = col - 1; c <= col + 1; c++) {
      const away = Math.hypot(
        c + 0.15 + hash(c, r) * 0.7 - x,
        r + 0.15 + hash(r + 31, c) * 0.7 - y,
      )
      if (away < first) {
        second = first
        first = away
      } else if (away < second) second = away
    }
  }
  return Math.min(1, second - first)
}

function paintLight(
  light: Exclude<LightId, 'none'>,
  width: number,
  height: number,
): Surface {
  const { canvas, ctx } = createSurface(width / 4, height / 4)
  const softness = lights[light](ctx, canvas.width, canvas.height)
  return softness ? blurSurface(canvas, softness) : canvas
}

/** Light and shadow falling over the whole composition. */
export function drawLight(
  ctx: Context,
  { light, lightOpacity }: Backdrop,
  width: number,
  height: number,
) {
  if (light === 'none' || !lightOpacity) return
  const raster = cache(`${light}|${width}|${height}`, () =>
    paintLight(light, width, height),
  )
  const adds = bright.includes(light)
  ctx.save()
  ctx.globalAlpha = (lightOpacity / 100) * (adds ? 1 : 0.8)
  ctx.globalCompositeOperation = adds ? 'screen' : 'multiply'
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(raster, 0, 0, width, height)
  ctx.restore()
}
