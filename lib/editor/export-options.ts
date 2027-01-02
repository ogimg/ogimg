import type { Design } from './types'

export type ExportFormat = 'png' | 'jpeg' | 'webp'

/** How large the file is. Named by what its long side reaches. */
export const exportSizes = {
  actual: { name: '1×', side: 0 },
  hd: { name: 'HD', side: 1920 },
  '4k': { name: '4K', side: 3840 },
  '6k': { name: '6K', side: 5760 },
} as const

export type ExportSize = keyof typeof exportSizes

export type ExportOptions = {
  format: ExportFormat
  size: ExportSize
  /** 1–100. PNG ignores it. */
  quality: number
}

/** The best file that still loads quickly as a link preview. */
export const exportDefaults: ExportOptions = {
  format: 'png',
  size: 'hd',
  quality: 100,
}

/**
 * Raster pixels per canvas pixel: the smallest whole number that reaches the
 * size. In between, the dots of a print would not all be equally wide.
 */
export const scaleOf = (
  { width, height }: Pick<Design, 'width' | 'height'>,
  size: ExportSize,
) => Math.max(1, Math.ceil(exportSizes[size].side / Math.max(width, height)))

/** X does not show a link picture that is larger than this. */
export const linkLimit = 5 * 1024 * 1024
