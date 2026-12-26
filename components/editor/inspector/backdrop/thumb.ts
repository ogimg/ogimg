import { createDesign, defaultBackdrop } from '@/lib/editor/create'
import type { Backdrop } from '@/lib/editor/types'

/** A small empty design, for showing a backdrop on a tile. */
export const thumb = (backdrop: Partial<Backdrop>) =>
  createDesign({
    id: 'thumb',
    name: 'Backdrop',
    width: 480,
    height: 360,
    backdrop: { ...defaultBackdrop, ...backdrop },
  })
