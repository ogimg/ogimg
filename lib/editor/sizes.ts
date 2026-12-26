import type { Size } from './types'

export type CanvasSize = Size & { id: string; name: string }

/** The smallest and the largest side a canvas can have. */
export const sizeLimits = { min: 200, max: 4000 }

export const sizeGroups: { name: string; sizes: CanvasSize[] }[] = [
  {
    name: 'Links',
    sizes: [
      { id: 'og', name: 'Open Graph', width: 1200, height: 630 },
      { id: 'x', name: 'X post', width: 1600, height: 900 },
      { id: 'linkedin', name: 'LinkedIn post', width: 1200, height: 627 },
      { id: 'github', name: 'GitHub', width: 1280, height: 640 },
    ],
  },
  {
    name: 'Social',
    sizes: [
      { id: 'square', name: 'Square', width: 1080, height: 1080 },
      { id: 'portrait', name: 'Portrait', width: 1080, height: 1350 },
      { id: 'story', name: 'Story', width: 1080, height: 1920 },
      { id: 'youtube', name: 'YouTube thumbnail', width: 1280, height: 720 },
    ],
  },
  {
    name: 'Headers',
    sizes: [
      { id: 'banner', name: 'X header', width: 1500, height: 500 },
      { id: 'cover', name: 'LinkedIn cover', width: 1584, height: 396 },
    ],
  },
  {
    name: 'Screens',
    sizes: [
      { id: 'wide', name: 'Wide', width: 1920, height: 1080 },
      { id: 'laptop', name: 'Laptop', width: 2560, height: 1600 },
      { id: '4k', name: '4K', width: 3840, height: 2160 },
    ],
  },
]

export const canvasSizes = sizeGroups.flatMap((group) => group.sizes)

export const sizeName = ({ width, height }: Size) =>
  canvasSizes.find((size) => size.width === width && size.height === height)
    ?.name ?? 'Custom'

/** "16:9" where that is short enough to read, and "1.90:1" where it is not. */
export function ratioName({ width, height }: Size) {
  const divide = (a: number, b: number): number => (b ? divide(b, a % b) : a)
  const by = divide(width, height)
  const [w, h] = [width / by, height / by]
  return w <= 32 && h <= 32 ? `${w}:${h}` : `${(width / height).toFixed(2)}:1`
}
