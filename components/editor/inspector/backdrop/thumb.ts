import { createDesign, defaultBackdrop } from '@/lib/editor/create'
import type { Backdrop, Size } from '@/lib/editor/types'

/** A small empty design, for showing a backdrop on a tile. */
export const thumb = (
  backdrop: Partial<Backdrop>,
  size: Size = { width: 480, height: 360 },
) =>
  createDesign({
    id: 'thumb',
    name: 'Backdrop',
    ...size,
    backdrop: { ...defaultBackdrop, ...backdrop },
  })
