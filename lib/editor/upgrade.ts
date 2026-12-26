import { defaultBackdrop } from './create'
import { framedHeight } from './frames'
import type { Design, FrameKind, ImageLayer, Subject } from './types'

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

/** Brings a design saved by an earlier version up to date. */
export function upgradeDesign(design: Design): Design {
  const { subject } = design
  return {
    ...design,
    // Settings that came later start at their defaults.
    backdrop: { ...defaultBackdrop, ...design.backdrop },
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
