import type { Design } from '../editor/types'
import { prepareDesign, renderDesign } from './index'
import { createSurface } from './surface'

export type ExportFormat = 'png' | 'jpeg' | 'webp'

export type ExportOptions = {
  format: ExportFormat
  scale: number
  /** 1–100. PNG ignores it. */
  quality: number
}

export async function exportDesign(
  source: Design,
  { format, scale, quality }: ExportOptions,
): Promise<Blob> {
  const design = await prepareDesign(source)
  const { canvas, ctx } = createSurface(
    design.width * scale,
    design.height * scale,
  )
  renderDesign(ctx, design, { scale })
  if (format === 'jpeg') {
    // JPEG has no transparency, so an empty backdrop becomes white.
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error('The image could not be saved.')),
      `image/${format}`,
      quality / 100,
    )
  })
}

/** A name that is safe in any file system. */
export const fileName = (
  { name }: Pick<Design, 'name'>,
  format: ExportFormat,
) => {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${slug || 'og-image'}.${format === 'jpeg' ? 'jpg' : format}`
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
