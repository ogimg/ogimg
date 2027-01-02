import { getAsset, loadAssets, registerAsset, replaceAsset } from './assets'
import { createId } from './create'
import { saveAsset } from './storage'

const maxBytes = 25 * 1024 * 1024
const maxSide = 4800
/** Files every browser opens as they are. */
const plain = ['image/png', 'image/jpeg', 'image/webp']

/**
 * Decodes an image once and scales oversized files down. Rasterizing also
 * makes SVG uploads self-contained, so exports stay readable. A picture that
 * needs neither is kept as it came, without a second round of compression.
 */
async function rasterize(file: Blob, trimmed = false) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    // `decode()` stalls in background tabs, so wait for the load event.
    await new Promise((resolve, reject) => {
      image.onload = resolve
      image.onerror = reject
      image.src = url
    })
    const width = image.naturalWidth || 1200
    const height = image.naturalHeight || 800
    const vector = file.type.includes('svg')
    const longest = Math.max(width, height)
    const scale = vector
      ? Math.min(4, 1600 / longest)
      : Math.min(1, maxSide / longest)
    if (scale === 1 && !trimmed && plain.includes(file.type)) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.imageSmoothingQuality = 'high'
    ctx?.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await toWebp(trimmed ? trim(canvas) : canvas)
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Cuts off the empty space around a logo, so its size is the size you see. */
function trim(canvas: HTMLCanvasElement) {
  const { width, height } = canvas
  const data = canvas.getContext('2d')?.getImageData(0, 0, width, height).data
  if (!data) return canvas
  let [left, top, right, bottom] = [width, height, -1, -1]
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < 8) continue
      if (x < left) left = x
      if (x > right) right = x
      if (y < top) top = y
      bottom = y
    }
  if (right < 0) return canvas
  const cut = document.createElement('canvas')
  cut.width = right - left + 1
  cut.height = bottom - top + 1
  cut.getContext('2d')?.drawImage(canvas, -left, -top)
  return cut
}

export const toWebp = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Empty picture.'))),
      'image/webp',
      // Full quality keeps every pixel, so small type in a screenshot is clean.
      1,
    ),
  )

/** A stored picture as a PNG, the one format every clipboard takes. */
export async function toPng(asset: string) {
  await loadAssets([asset])
  const image = getAsset(asset)
  if (!image) throw new Error('Missing image data.')
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  canvas.getContext('2d')?.drawImage(image, 0, 0)
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) =>
      blob ? resolve(blob) : reject(new Error('Empty picture.')),
    ),
  )
}

/** Adds an image to the design's files and stores a local copy. */
export async function importImage(file: Blob, { trimmed = false } = {}) {
  if (!file.type.startsWith('image/'))
    throw new Error('That file is not an image. Use a PNG, JPEG, WebP or SVG.')
  if (file.size > maxBytes)
    throw new Error('That image is over 25 MB. Export a smaller one and retry.')
  try {
    const blob = await rasterize(file, trimmed)
    const id = createId('asset')
    const ratio = await registerAsset(id, blob)
    // A full or blocked database must not stop the edit itself.
    await saveAsset(id, blob).catch(() => {})
    return { id, ratio }
  } catch {
    throw new Error('That image could not be opened. Try a PNG or JPEG copy.')
  }
}

/** Adds a picture that is fine as it is, so its file stays the original. */
export async function keepImage(file: Blob) {
  const id = createId('asset')
  const ratio = await registerAsset(id, file)
  await saveAsset(id, file).catch(() => {})
  return { id, ratio }
}

/** Replaces the file behind an id, for example with a sharper copy. */
export async function refreshImage(id: string, file: Blob) {
  const blob = await rasterize(file)
  await replaceAsset(id, blob)
  await saveAsset(id, blob).catch(() => {})
}
