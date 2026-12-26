// Decode once before storing a local copy. Rasterizing also makes SVG uploads
// self-contained and keeps the exported canvas readable.
export async function readAsset(file: File) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.')
  if (file.size > 20 * 1024 * 1024)
    throw new Error('Choose an image under 20 MB.')
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, 3000 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error()
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return {
      data: canvas.toDataURL('image/webp', 0.96),
      ratio: canvas.width / canvas.height,
    }
  } catch {
    throw new Error('Couldn’t read the image. Try a PNG, JPEG, or WebP.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
