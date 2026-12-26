import { defaultBackdrop } from './create'
import { framedHeight } from './frames'
import type {
  Backdrop,
  Design,
  FrameKind,
  ImageLayer,
  Subject,
  WallpaperId,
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

/** Backgrounds that came before wallpapers, and what took their place. */
const successors: Record<string, WallpaperId> = {
  paper: 'dunes',
  quarry: 'dunes',
  ribbon: 'drape',
  organ: 'panes',
  pleats: 'slats',
  mosaic: 'slats',
  overprint: 'haze',
  stage: 'orb',
  arches: 'bloom',
  scales: 'bloom',
  beads: 'contours',
  weave: 'contours',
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
  const wallpaper = successors[craft ?? ''] ?? next.wallpaper
  return { ...next, kind: 'wallpaper', wallpaper }
}

/** Brings a design saved by an earlier version up to date. */
export function upgradeDesign(design: Design): Design {
  const { subject } = design
  return {
    ...design,
    backdrop: upgradeBackdrop(design.backdrop),
    layers: design.layers.map((layer) =>
      layer.type === 'image' ? upgradeImage(layer) : layer,
    ),
    ...(subject && {
      subject: {
        ...subject,
        page: subject.page ?? pictureOf(subject),
        card: subject.card ?? null,
      },
    }),
  }
}

const pictureOf = ({ asset, ratio, site }: Subject) =>
  site ? { asset, ratio } : null
