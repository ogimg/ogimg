import { registerAsset } from './assets'
import { createId } from './create'
import { saveAsset } from './storage'

const maxBytes = 25 * 1024 * 1024
const maxSide = 3200

/**
 * Decodes an image once, scales oversized files down and stores a local copy.
 * Rasterizing also makes SVG uploads self-contained, so exports stay readable.
 */
export async function importImage(file: Blob) {
  if (!file.type.startsWith('image/'))
    throw new Error('That file is not an image. Use a PNG, JPEG, WebP or SVG.')
  if (file.size > maxBytes)
    throw new Error('That image is over 25 MB. Export a smaller one and retry.')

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
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.95),
    )
    if (!blob) throw new Error()
    const id = createId('asset')
    const ratio = await registerAsset(id, blob)
    // A full or blocked database must not stop the edit itself.
    await saveAsset(id, blob).catch(() => {})
    return { id, ratio }
  } catch {
    throw new Error('That image could not be opened. Try a PNG or JPEG copy.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
