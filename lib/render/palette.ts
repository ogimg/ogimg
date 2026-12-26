import { getAsset } from '../editor/assets'
import { luminance, mix, rgbToHex } from '../editor/color'
import { sceneBackdrop } from '../editor/create'
import type { Backdrop, Gradient } from '../editor/types'
import { shrink } from './surface'

const cache = new Map<string, string[]>()

const saturation = (rgb: number[]) => Math.max(...rgb) - Math.min(...rgb)

/** The picture's opaque pixels, read from a small copy. */
function samplePixels(asset: string) {
  const image = getAsset(asset)
  if (!image) return []
  const side = 64
  const crop = {
    x: 0,
    y: 0,
    width: image.naturalWidth,
    height: image.naturalHeight,
  }
  const small = shrink(image, side, side, crop).getContext('2d')
  if (!small) return []
  const { data } = small.getImageData(0, 0, side, side)
  const pixels: number[][] = []
  for (let i = 0; i < data.length; i += 4)
    if (data[i + 3] > 200) pixels.push([data[i], data[i + 1], data[i + 2]])
  return pixels
}

const hueOf = ([r, g, b]: number[]) => {
  const top = Math.max(r, g, b)
  const span = top - Math.min(r, g, b)
  if (top === r) return ((g - b) / span + 6) % 6
  return top === g ? (b - r) / span + 2 : (r - g) / span + 4
}

/**
 * The strong colors in a picture and how much of it each one covers, widest
 * first. Small logos and photos score low, so they cannot pass for a brand.
 */
export function imageHues(asset: string) {
  const pixels = samplePixels(asset)
  const buckets = Array.from({ length: 12 }, () => [0, 0, 0, 0, 0])
  for (const pixel of pixels) {
    const strength = saturation(pixel)
    if (strength < 56) continue
    const bucket = buckets[Math.floor(hueOf(pixel) * 2) % 12]
    const weight = strength ** 2
    for (let c = 0; c < 3; c++) bucket[c] += pixel[c] * weight
    bucket[3] += weight
    bucket[4]++
  }
  return buckets
    .filter((bucket) => bucket[4])
    .map(([r, g, b, weight, count]) => ({
      color: rgbToHex([r / weight, g / weight, b / weight]),
      share: count / pixels.length,
    }))
    .sort((a, b) => b.share - a.share)
}

/** Six representative colors, lightest first. */
export function imagePalette(asset: string): string[] {
  const hit = cache.get(asset)
  if (hit) return hit
  const pixels = samplePixels(asset)
  if (!pixels.length) return []

  // Start from pixels that are far apart, so small accents keep a cluster.
  const distance = (a: number[], b: number[]) =>
    (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
  const centers = [pixels[0]]
  while (centers.length < 6) {
    let far = pixels[0]
    let best = -1
    for (const pixel of pixels) {
      const gap = Math.min(...centers.map((c) => distance(c, pixel)))
      if (gap > best) {
        best = gap
        far = pixel
      }
    }
    centers.push(far)
  }
  for (let pass = 0; pass < 6; pass++) {
    const sums = centers.map(() => [0, 0, 0, 0])
    for (const pixel of pixels) {
      let nearest = 0
      for (let i = 1; i < centers.length; i++)
        if (distance(centers[i], pixel) < distance(centers[nearest], pixel))
          nearest = i
      for (let c = 0; c < 3; c++) sums[nearest][c] += pixel[c]
      sums[nearest][3]++
    }
    sums.forEach((sum, i) => {
      if (sum[3])
        centers[i] = [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]]
    })
  }
  const palette = centers
    .map(rgbToHex)
    .sort((a, b) => luminance(b) - luminance(a))
  cache.set(asset, palette)
  return palette
}

export type BackdropPatch = Partial<Backdrop>

/** Backdrops built from a picture's own colors. */
export function backdropsFrom(
  palette: string[],
  seed: number,
): BackdropPatch[] {
  if (palette.length < 4) return []
  const hue = (hex: string) =>
    saturation([1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)))
  const vivid = [...palette].sort((a, b) => hue(b) - hue(a))
  const [accent, second] = vivid
  const light = mix(palette[0], '#ffffff', 0.35)
  const dark = mix(palette[palette.length - 1], '#08080c', 0.35)
  const mesh = (stops: string[], angle: number): BackdropPatch => ({
    kind: 'gradient',
    gradient: {
      type: 'mesh',
      angle: (angle + seed * 67) % 360,
      stops,
    } as Gradient,
  })
  return [
    mesh(
      [
        light,
        mix(accent, '#ffffff', 0.45),
        mix(second, '#ffffff', 0.55),
        light,
      ],
      135,
    ),
    mesh(
      [
        mix(accent, '#ffffff', 0.12),
        accent,
        mix(second, dark, 0.25),
        mix(accent, dark, 0.4),
      ],
      40,
    ),
    mesh([dark, mix(accent, dark, 0.45), dark, mix(second, dark, 0.5)], 200),
    sceneBackdrop('clouds', accent, light, { seed: seed + 3, density: 48 }),
    sceneBackdrop('flow', mix(accent, '#ffffff', 0.3), dark, {
      seed: seed + 2,
      density: 34,
    }),
  ].map(
    ({ kind, gradient, scene, effect, density, seed: own }: BackdropPatch) =>
      kind === 'scene'
        ? { kind, scene, effect, density, seed: own }
        : { kind, gradient },
  )
}
