import { hexToRgb, luminance } from '../editor/color'
import type { Effect } from '../editor/types'
import { type Context, createSurface } from './surface'

/** Ink density per cell, with optional source colors and coverage. */
export type Field = {
  cols: number
  rows: number
  density: Float32Array
  pixels?: Uint8ClampedArray
}

/** Ordered 8×8 Bayer thresholds, normalized to 0–1. */
export const bayer8 = (() => {
  let matrix = [[0]]
  for (let size = 1; size < 8; size *= 2) {
    const next = Array.from({ length: size * 2 }, () =>
      new Array<number>(size * 2).fill(0),
    )
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const value = matrix[y][x] * 4
        next[y][x] = value
        next[y][x + size] = value + 2
        next[y + size][x] = value + 3
        next[y + size][x + size] = value + 1
      }
    }
    matrix = next
  }
  return Float32Array.from(matrix.flat(), (value) => (value + 0.5) / 64)
})()

/** Decides which cells receive ink. */
export function quantize(
  { cols, rows, density }: Field,
  kind: 'dither' | 'diffuse',
) {
  const output = new Uint8Array(cols * rows)
  if (kind === 'dither') {
    for (let i = 0; i < output.length; i++) {
      const threshold =
        bayer8[((Math.floor(i / cols) & 7) << 3) | ((i % cols) & 7)]
      output[i] = density[i] > threshold ? 1 : 0
    }
    return output
  }
  // Atkinson diffusion keeps highlights open, like an early desktop scan.
  const error = Float32Array.from(density)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      const on = error[i] > 0.5 ? 1 : 0
      output[i] = on
      const share = (error[i] - on) / 8
      if (x + 1 < cols) error[i + 1] += share
      if (x + 2 < cols) error[i + 2] += share
      if (y + 1 < rows) {
        if (x > 0) error[i + cols - 1] += share
        error[i + cols] += share
        if (x + 1 < cols) error[i + cols + 1] += share
      }
      if (y + 2 < rows) error[i + cols * 2] += share
    }
  }
  return output
}

const levels = 3

/** A scan that keeps its colors: the same diffusion, once for each channel. */
function diffuseColors({ cols, rows }: Field, pixels: Uint8ClampedArray) {
  const output = new Uint8ClampedArray(pixels)
  const channel = new Float32Array(cols * rows)
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < channel.length; i++)
      channel[i] = (pixels[i * 4 + c] / 255) * levels
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x
        const value = Math.min(levels, Math.max(0, Math.round(channel[i])))
        output[i * 4 + c] = (value / levels) * 255
        const share = (channel[i] - value) / 8
        if (x + 1 < cols) channel[i + 1] += share
        if (x + 2 < cols) channel[i + 2] += share
        if (y + 1 < rows) {
          if (x > 0) channel[i + cols - 1] += share
          channel[i + cols] += share
          if (x + 1 < cols) channel[i + cols + 1] += share
        }
        if (y + 2 < rows) channel[i + cols * 2] += share
      }
    }
  }
  return output
}
const glyphs = ' .:-=+*#%@'

function drawCells(
  ctx: Context,
  field: Field,
  effect: Effect,
  width: number,
  height: number,
) {
  const { cols, rows, pixels } = field
  const { canvas, ctx: cells } = createSurface(cols, rows)
  const image = cells.createImageData(cols, rows)
  const ink = hexToRgb(effect.ink)
  const paper = effect.paper ? hexToRgb(effect.paper) : null
  const useColor = effect.color && pixels
  const mask = useColor
    ? null
    : quantize(field, effect.kind === 'diffuse' ? 'diffuse' : 'dither')
  const scanned =
    useColor && effect.kind === 'diffuse' ? diffuseColors(field, pixels) : null
  for (let i = 0; i < cols * rows; i++) {
    const at = i * 4
    const alpha = pixels ? pixels[at + 3] : 255
    if (alpha < 110) continue
    if (scanned) {
      image.data.set(scanned.subarray(at, at + 3), at)
      image.data[at + 3] = 255
      continue
    }
    if (useColor) {
      const threshold =
        bayer8[((Math.floor(i / cols) & 7) << 3) | ((i % cols) & 7)]
      for (let c = 0; c < 3; c++) {
        const value = (pixels[at + c] / 255) * levels
        image.data[at + c] = (Math.floor(value + threshold) / levels) * 255
      }
      image.data[at + 3] = 255
      continue
    }
    const tone = mask?.[i] ? ink : paper
    if (!tone) continue
    image.data.set(tone, at)
    image.data[at + 3] = 255
  }
  cells.putImageData(image, 0, 0)
  const scale = (width / cols) * ctx.getTransform().a
  ctx.imageSmoothingEnabled = scale < 1.6
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(canvas, 0, 0, width, height)
  ctx.imageSmoothingEnabled = true
}

function cellColor(field: Field, effect: Effect, index: number) {
  const { pixels } = field
  if (!effect.color || !pixels) return effect.ink
  const at = index * 4
  return `rgb(${pixels[at]},${pixels[at + 1]},${pixels[at + 2]})`
}

/** The glyph shows how light a cell is, so on dark paper its color is vivid. */
function glyphColor(pixels: Uint8ClampedArray, at: number) {
  const top = Math.max(pixels[at], pixels[at + 1], pixels[at + 2], 1)
  const lift = Math.max(1, Math.min(6, 235 / top))
  const [r, g, b] = [0, 1, 2].map((c) => Math.round(pixels[at + c] * lift))
  return `rgb(${r},${g},${b})`
}

const covered = (field: Field, index: number) =>
  !field.pixels || field.pixels[index * 4 + 3] > 110

function drawPaper(
  ctx: Context,
  field: Field,
  effect: Effect,
  width: number,
  height: number,
) {
  if (!effect.paper) return
  ctx.fillStyle = effect.paper
  // In one piece when nothing shows through, so no seams are left between rows.
  if (field.density.every((_, i) => covered(field, i))) {
    ctx.fillRect(0, 0, width, height)
    return
  }
  const w = width / field.cols
  const h = height / field.rows
  for (let row = 0; row < field.rows; row++) {
    let start = -1
    for (let col = 0; col <= field.cols; col++) {
      const on = col < field.cols && covered(field, row * field.cols + col)
      if (on && start < 0) start = col
      if (!on && start >= 0) {
        ctx.fillRect(start * w, row * h, (col - start) * w + 0.5, h + 0.5)
        start = -1
      }
    }
  }
}

function drawHalftone(
  ctx: Context,
  field: Field,
  effect: Effect,
  width: number,
  height: number,
) {
  drawPaper(ctx, field, effect, width, height)
  const { cols, rows, density } = field
  const w = width / cols
  const h = height / rows
  ctx.fillStyle = effect.ink
  if (!effect.color) ctx.beginPath()
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col
      if (!covered(field, i)) continue
      const value = effect.color ? Math.max(0.34, density[i]) : density[i]
      const radius = Math.sqrt(value) * w * 0.66
      if (radius < w * 0.09) continue
      const x = (col + (row % 2 ? 0.75 : 0.25)) * w
      const y = (row + 0.5) * h
      if (effect.color) {
        ctx.fillStyle = cellColor(field, effect, i)
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.moveTo(x + radius, y)
        ctx.arc(x, y, radius, 0, Math.PI * 2)
      }
    }
  }
  if (!effect.color) ctx.fill()
}

function drawAscii(
  ctx: Context,
  field: Field,
  effect: Effect,
  width: number,
  height: number,
) {
  drawPaper(ctx, field, effect, width, height)
  const { cols, rows, density, pixels } = field
  const w = width / cols
  const h = height / rows
  const vivid =
    effect.color && pixels && effect.paper && luminance(effect.paper) < 0.2
  ctx.font = `600 ${h * 1.02}px ui-monospace, Menlo, Consolas, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = effect.ink
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col
      if (!covered(field, i)) continue
      const value =
        effect.color && !vivid ? Math.max(0.5, density[i]) : density[i]
      const glyph = glyphs[Math.min(9, Math.floor(value * 10))]
      if (glyph === ' ') continue
      if (effect.color)
        ctx.fillStyle = vivid
          ? glyphColor(pixels, i * 4)
          : cellColor(field, effect, i)
      ctx.fillText(glyph, (col + 0.5) * w, (row + 0.5) * h)
    }
  }
}

/** How many cells an effect needs to cover an area. */
export function effectGrid(effect: Effect, width: number, height: number) {
  const cell = Math.max(1, effect.cell)
  if (effect.kind === 'ascii') {
    return {
      cols: Math.max(1, Math.round(width / (cell * 2))),
      rows: Math.max(1, Math.round(height / (cell * 3.4))),
    }
  }
  const size = effect.kind === 'halftone' ? cell * 1.7 : cell
  return {
    cols: Math.max(1, Math.round(width / size)),
    rows: Math.max(1, Math.round(height / size)),
  }
}

export function drawField(
  ctx: Context,
  field: Field,
  effect: Effect,
  width: number,
  height: number,
) {
  ctx.save()
  if (effect.kind === 'halftone')
    drawHalftone(ctx, field, effect, width, height)
  else if (effect.kind === 'ascii') drawAscii(ctx, field, effect, width, height)
  else drawCells(ctx, field, effect, width, height)
  ctx.restore()
}

/** Blends paper into ink without printing dots. */
export function drawTone(
  ctx: Context,
  { cols, rows, density }: Field,
  effect: Effect,
  width: number,
  height: number,
) {
  const { canvas, ctx: small } = createSurface(cols, rows)
  const image = small.createImageData(cols, rows)
  const ink = hexToRgb(effect.ink)
  const paper = effect.paper ? hexToRgb(effect.paper) : ink
  for (let i = 0; i < density.length; i++) {
    const at = i * 4
    for (let c = 0; c < 3; c++)
      image.data[at + c] = paper[c] + (ink[c] - paper[c]) * density[i]
    image.data[at + 3] = effect.paper ? 255 : density[i] * 255
  }
  small.putImageData(image, 0, 0)
  ctx.save()
  ctx.imageSmoothingQuality = 'high'
  // Overscan hides the clamped edge pixels of the small raster.
  ctx.drawImage(canvas, 1, 1, cols - 2, rows - 2, 0, 0, width, height)
  ctx.restore()
}

/** Reads a small raster as ink density, stretching flat images to full range. */
export function imageField(
  pixels: Uint8ClampedArray,
  cols: number,
  rows: number,
  effect: Effect,
): Field {
  const density = new Float32Array(cols * rows)
  const histogram = new Uint32Array(256)
  let count = 0
  for (let i = 0; i < density.length; i++) {
    const at = i * 4
    const tone =
      0.2126 * pixels[at] + 0.7152 * pixels[at + 1] + 0.0722 * pixels[at + 2]
    density[i] = tone / 255
    if (pixels[at + 3] > 110) {
      histogram[Math.round(tone)]++
      count++
    }
  }
  const find = (share: number) => {
    let sum = 0
    for (let tone = 0; tone < 256; tone++) {
      sum += histogram[tone]
      if (sum >= count * share) return tone / 255
    }
    return 1
  }
  const low = find(0.015)
  const span = Math.max(0.12, find(0.985) - low)
  // Ink lands on the shadows unless the ink itself is the lighter color.
  const paper = effect.paper
    ? luminance(effect.paper)
    : 1 - luminance(effect.ink)
  const inkIsDarker = luminance(effect.ink) <= paper
  for (let i = 0; i < density.length; i++) {
    const tone = Math.min(1, Math.max(0, (density[i] - low) / span))
    density[i] = inkIsDarker ? 1 - tone : tone
  }
  return { cols, rows, density, pixels }
}
