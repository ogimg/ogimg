export type Surface = HTMLCanvasElement
export type Context = CanvasRenderingContext2D

export function createSurface(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const ctx = canvas.getContext('2d', { willReadFrequently: false })
  if (!ctx) throw new Error('This browser blocked canvas drawing.')
  // Browsers start at low, which shows wherever a picture is scaled.
  ctx.imageSmoothingQuality = 'high'
  return { canvas, ctx }
}

/** A small least-recently-used cache, limited by the pixels it holds. */
export function createSurfaceCache(maxPixels: number) {
  const entries = new Map<string, Surface>()
  let pixels = 0
  return (key: string, draw: () => Surface) => {
    const hit = entries.get(key)
    if (hit) {
      entries.delete(key)
      entries.set(key, hit)
      return hit
    }
    const surface = draw()
    entries.set(key, surface)
    pixels += surface.width * surface.height
    for (const [oldest, old] of entries) {
      if (pixels <= maxPixels || oldest === key) break
      entries.delete(oldest)
      pixels -= old.width * old.height
    }
    return surface
  }
}

/** Halves an image in steps, which avoids the shimmer of one big downscale. */
export function shrink(
  source: CanvasImageSource & { width: number; height: number },
  width: number,
  height: number,
  crop = { x: 0, y: 0, width: source.width, height: source.height },
) {
  let current: CanvasImageSource = source
  let { x, y, width: w, height: h } = crop
  while (w / 2 > width && h / 2 > height) {
    const { canvas, ctx } = createSurface(w / 2, h / 2)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(current, x, y, w, h, 0, 0, canvas.width, canvas.height)
    current = canvas
    x = 0
    y = 0
    w = canvas.width
    h = canvas.height
  }
  const { canvas, ctx } = createSurface(width, height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(current, x, y, w, h, 0, 0, canvas.width, canvas.height)
  return canvas
}

function boxBlur(
  source: Uint8ClampedArray,
  target: Uint8ClampedArray,
  width: number,
  height: number,
  radius: number,
  vertical: boolean,
) {
  const lines = vertical ? width : height
  const length = vertical ? height : width
  const step = (vertical ? width : 1) * 4
  const jump = (vertical ? 1 : width) * 4
  const span = radius * 2 + 1
  for (let line = 0; line < lines; line++) {
    const start = line * jump
    for (let channel = 0; channel < 4; channel++) {
      let sum = 0
      for (let i = -radius; i <= radius; i++) {
        const index = Math.min(length - 1, Math.max(0, i))
        sum += source[start + index * step + channel]
      }
      for (let i = 0; i < length; i++) {
        target[start + i * step + channel] = sum / span
        const add = Math.min(length - 1, i + radius + 1)
        const drop = Math.max(0, i - radius)
        sum +=
          source[start + add * step + channel] -
          source[start + drop * step + channel]
      }
    }
  }
}

/**
 * A soft blur without `ctx.filter`, which Safari does not support. Large radii
 * run at a lower resolution, so cost stays flat as the blur grows.
 */
export function blurSurface(source: Surface, radius: number) {
  if (radius < 0.5) return source
  const reduce = Math.max(1, Math.min(8, Math.floor(radius / 4)))
  const small =
    reduce > 1
      ? shrink(source, source.width / reduce, source.height / reduce)
      : source
  const { canvas, ctx } = createSurface(small.width, small.height)
  ctx.drawImage(small, 0, 0)
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const swap = new Uint8ClampedArray(image.data.length)
  const size = Math.max(1, Math.round((radius / reduce) * 0.6))
  for (let pass = 0; pass < 3; pass++) {
    boxBlur(image.data, swap, canvas.width, canvas.height, size, false)
    boxBlur(swap, image.data, canvas.width, canvas.height, size, true)
  }
  ctx.putImageData(image, 0, 0)
  if (reduce === 1) return canvas
  const output = createSurface(source.width, source.height)
  output.ctx.imageSmoothingQuality = 'high'
  output.ctx.drawImage(canvas, 0, 0, source.width, source.height)
  return output.canvas
}

/** Draws an image to cover a rectangle, cropping whatever does not fit. */
export function coverCrop(
  image: { width: number; height: number },
  width: number,
  height: number,
) {
  const scale = Math.max(width / image.width, height / image.height)
  const w = width / scale
  const h = height / scale
  return {
    x: (image.width - w) / 2,
    y: (image.height - h) / 2,
    width: w,
    height: h,
  }
}
