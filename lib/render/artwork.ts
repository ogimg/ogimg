import { getAsset } from '../editor/assets'
import { hexToRgb } from '../editor/color'
import type { ArtworkId, SceneId } from '../editor/types'
import { lineArt } from './lines'
import { softArt } from './soft'
import { type Context, createSurface, type Surface } from './surface'

/** Every artwork is painted on this board, then scaled to cover the canvas. */
const board = { width: 1200, height: 630 }

/** `paper` is empty when the artwork lies on nothing. */
export type Paint = (
  ctx: Context,
  ink: string,
  seed: number,
  paper: string,
) => void

function glow(
  ctx: Context,
  color: string,
  x: number,
  y: number,
  radiusX: number,
  radiusY: number,
  strength: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(radiusX, radiusY)
  ctx.globalAlpha *= strength
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  light.addColorStop(0, color)
  light.addColorStop(0.5, `${color}70`)
  light.addColorStop(1, `${color}00`)
  ctx.fillStyle = light
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

/** An engraved mountain. The blue in the file is only a mask for the ink. */
const alpineAsset = '/samples/alpine.webp'
let alpineMask: Surface | undefined

function readAlpineMask() {
  if (alpineMask) return alpineMask
  const image = getAsset(alpineAsset)
  if (!image) return undefined
  const { canvas, ctx } = createSurface(image.naturalWidth, image.naturalHeight)
  ctx.drawImage(image, 0, 0)
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
  // The printed blue still holds a little red, so full ink sits at 36.
  for (let i = 0; i < pixels.data.length; i += 4)
    pixels.data[i + 3] = Math.min(1, (255 - pixels.data[i]) / 219) * 255
  ctx.putImageData(pixels, 0, 0)
  alpineMask = canvas
  return canvas
}

const alpine: Paint = (ctx, ink) => {
  const mask = readAlpineMask()
  if (!mask) return
  const { canvas, ctx: tint } = createSurface(mask.width, mask.height)
  tint.drawImage(mask, 0, 0)
  tint.globalCompositeOperation = 'source-in'
  tint.fillStyle = ink
  tint.fillRect(0, 0, canvas.width, canvas.height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(canvas, 0, 0, board.width, board.height)
}

/** One tilted ring, drawn 188 times along a bending loop. */
const orbit: Paint = (ctx, ink, seed) => {
  ctx.lineWidth = 1.35
  ctx.strokeStyle = `${ink}ae`
  for (let i = 0; i < 188; i++) {
    const angle = (i * 2 * Math.PI) / 188
    const bend = 2 * angle + 0.5 + seed * 0.4
    const x = 984 + 270 * Math.cos(angle) + 65 * Math.sin(bend)
    const y = 335 + 229 * Math.sin(angle) + 86 * Math.cos(bend)
    const radius = 126 + 48 * Math.sin(3 * angle + seed * 0.7)
    ctx.beginPath()
    ctx.ellipse(x, y, radius, radius * 0.62, angle * 1.5, 0, Math.PI * 2)
    ctx.stroke()
  }
}

/** Light behind overlapping sheets of vellum. */
const mist: Paint = (ctx, ink, seed) => {
  const drift = Math.sin(seed) * 160
  glow(ctx, ink, 80 + drift, 580, 600, 360, 0.82)
  glow(ctx, ink, 1150 - drift, -35, 610, 565, 0.94)
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.translate(0, i * 65)
    ctx.beginPath()
    ctx.moveTo(0, 325 + i * 29)
    ctx.bezierCurveTo(490, 80 + drift, 850, 780 - 110 * i - drift, 1200, -150)
    ctx.lineTo(1200, 630)
    ctx.lineTo(0, 630)
    ctx.closePath()
    ctx.clip()
    glow(ctx, '#ffffff', 730, 235, 670, 300, 0.72)
    glow(ctx, ink, 940, 420 - 65 * i, 420, 310, 0.48)
    glow(ctx, '#ffffff', 160, 270, 490, 245, 0.72)
    ctx.restore()
  }
}

/** Color seen through twenty flutes of ribbed glass. */
const prism: Paint = (ctx, ink, seed) => {
  const lift = Math.sin(seed * 0.9) * 150
  glow(ctx, ink, -55, -44, 520, 340, 0.94)
  glow(ctx, ink, 1080, 485 - lift, 730, 425, 0.86)
  for (let left = 0; left < board.width; left += 60) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, 0, 60, board.height)
    ctx.clip()
    const across = left / board.width
    const height = 780 - 460 * across - lift
    const light = Math.min(1, across * across * 1.6)
    glow(ctx, ink, left + 4, height, 95, 290, light)
    glow(ctx, '#ffffff', left + 78, height + 145, 84, 440, light * 0.61)
    glow(ctx, ink, left - 12, height, 18, 340, light)
    glow(ctx, '#ffffff', left + 70, 12, 85, 340, (1 - across) * 0.7)
    ctx.restore()
  }
}

const bayer4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

/** A dithered swell that fades out before it reaches the text. */
const wave: Paint = (ctx, ink, seed) => {
  const cols = 300
  const rows = 100
  const { canvas, ctx: cells } = createSurface(cols, rows)
  const image = cells.createImageData(cols, rows)
  const rgb = hexToRgb(ink)
  for (let i = 0; i < cols * rows; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const x = col * 4
    const y = row * 4
    const fade = 1 - y / 400
    const swell = Math.sin(
      x / 78 + seed * 1.7 + 1.9 * Math.cos(y / 99 + x / 193 + seed),
    )
    const detail = Math.sin(x / 39 - y / 97) * 0.15
    const density = (swell * 0.64 + detail + 0.6) * fade
    if (density * 16 <= bayer4[(row % 4) * 4 + (col % 4)] + 0.5) continue
    image.data.set(rgb, i * 4)
    image.data[i * 4 + 3] = Math.min(1, fade * 1.8) * 255
  }
  cells.putImageData(image, 0, 0)
  // Whole dots stay crisp, and thumbnails blend them instead of dropping some.
  ctx.imageSmoothingEnabled = ctx.getTransform().a * 4 < 1.6
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(canvas, 0, 0, cols * 4, rows * 4)
}

/** Dashed guides around a clear center, like a layout sheet. */
const blueprint: Paint = (ctx, ink) => {
  ctx.fillStyle = ink
  ctx.strokeStyle = ink
  ctx.setLineDash([9, 5])
  ctx.globalAlpha *= 0.32
  ctx.beginPath()
  for (const x of [294, 906]) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x, board.height)
  }
  for (const y of [216, 414]) {
    ctx.moveTo(0, y)
    ctx.lineTo(board.width, y)
  }
  ctx.stroke()
  for (let y = 9; y < board.height; y += 14) {
    if (y >= 210 && y <= 420) continue
    for (let x = 306; x < 906; x += 14) ctx.fillRect(x, y, 2, 2)
  }
}

const paints: Record<ArtworkId, Paint> = {
  alpine,
  orbit,
  mist,
  prism,
  wave,
  blueprint,
  ...softArt,
  ...lineArt,
}

export const isArtwork = (id: SceneId): id is ArtworkId => id in paints

/** Artworks that look different when the variation slider moves. */
export const artworkVaries = (id: ArtworkId) =>
  id !== 'alpine' && id !== 'blueprint'

/** The file an artwork needs before it can be painted, if any. */
export const artworkAsset = (id: SceneId) =>
  id === 'alpine' ? alpineAsset : ''

type ArtworkOptions = {
  seed: number
  zoom: number
  density: number
  paper: string
}

export function drawArtwork(
  ctx: Context,
  id: ArtworkId,
  ink: string,
  width: number,
  height: number,
  { seed, zoom, density, paper }: ArtworkOptions,
) {
  const cover = Math.max(width / board.width, height / board.height)
  const scale = cover * (zoom / 100)
  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.scale(scale, scale)
  ctx.translate(-board.width / 2, -board.height / 2)
  // 50 is the artwork as painted. Below that the ink thins out.
  ctx.globalAlpha = Math.min(1, density / 50)
  paints[id](ctx, ink, seed, paper)
  ctx.restore()
}
