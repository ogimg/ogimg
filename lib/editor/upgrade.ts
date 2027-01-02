import { crafts } from './crafts'
import { defaultBackdrop } from './create'
import { framedHeight } from './frames'
import type {
  Backdrop,
  CraftId,
  Design,
  FrameKind,
  ImageLayer,
  Subject,
} from './types'

const current: FrameKind[] = ['none', 'glass', 'card', 'stack', 'fan']

type StoredImage = Omit<ImageLayer, 'edge' | 'edgeOpacity'> &
  Partial<Pick<ImageLayer, 'edge' | 'edgeOpacity'>>

function upgradeImage(layer: StoredImage): ImageLayer {
  const next: ImageLayer = {
    ...layer,
    edge: layer.edge ?? layer.width * (layer.frame === 'card' ? 0.024 : 0.016),
    edgeOpacity: layer.edgeOpacity ?? 34,
  }
  if (current.includes(layer.frame)) return next
  // Window bars and phones are gone. Glass takes up the same kind of space.
  const framed: ImageLayer = { ...next, frame: 'glass' }
  return { ...framed, height: framedHeight(framed) }
}

type StoredBackdrop = Omit<Backdrop, 'kind'> & {
  kind: Backdrop['kind'] | 'craft'
  craft?: string
  craftDepth?: number
}

function upgradeBackdrop(stored: StoredBackdrop): Backdrop {
  const { kind, craft, craftDepth, ...rest } = stored
  // Settings that came later start at their defaults.
  const next = { ...defaultBackdrop, ...rest }
  if (kind !== 'craft') return { ...next, kind }
  // Crafts were a kind of their own before they became wallpapers.
  const wallpaper =
    craft && Object.hasOwn(crafts, craft) ? (craft as CraftId) : next.wallpaper
  return {
    ...next,
    kind: 'wallpaper',
    wallpaper,
    depth: craftDepth ?? next.depth,
  }
}

export const upgradeSubject = (subject: Subject): Subject => ({
  ...subject,
  page: subject.page ?? pictureOf(subject),
  card: subject.card ?? null,
})

/** Brings a design saved by an earlier version up to date. */
export function upgradeDesign(design: Design): Design {
  const { subject } = design
  return {
    ...design,
    backdrop: upgradeBackdrop(design.backdrop),
    layers: design.layers.map((layer) =>
      layer.type === 'image' ? upgradeImage(layer) : layer,
    ),
    ...(subject && { subject: upgradeSubject(subject) }),
  }
}

const pictureOf = ({ asset, ratio, site }: Subject) =>
  site ? { asset, ratio } : null
