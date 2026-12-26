import type { FrameKind, ImageLayer } from './types'

export const frameNames: Record<FrameKind, string> = {
  none: 'None',
  macos: 'macOS',
  safari: 'Safari',
  windows: 'Windows',
  glass: 'Glass',
  card: 'Card',
  stack: 'Stack',
  fan: 'Fan',
  phone: 'Phone',
}

export const frameKinds = Object.keys(frameNames) as FrameKind[]

type Framed = Pick<ImageLayer, 'frame' | 'width' | 'ratio'>

/** Space the frame takes around the picture. It scales with the width. */
export function frameInsets({ frame, width }: Pick<Framed, 'frame' | 'width'>) {
  const all = (value: number) => ({
    top: value,
    right: value,
    bottom: value,
    left: value,
  })
  switch (frame) {
    case 'macos':
    case 'windows':
      return { ...all(0), top: width * 0.046 }
    case 'safari':
      return { ...all(0), top: width * 0.058 }
    case 'glass':
      return all(width * 0.016)
    case 'card':
      return all(width * 0.024)
    case 'stack':
      return { ...all(0), top: width * 0.056 }
    case 'phone':
      return all(width * 0.042)
    default:
      return all(0)
  }
}

/** The layer height that shows the whole picture, uncropped. */
export function framedHeight(layer: Framed) {
  const inset = frameInsets(layer)
  const inner = layer.width - inset.left - inset.right
  return inner / layer.ratio + inset.top + inset.bottom
}

/** Swaps the frame and keeps the picture itself uncropped. */
export function withFrame(layer: ImageLayer, frame: FrameKind): ImageLayer {
  const next = { ...layer, frame }
  return { ...next, height: framedHeight(next) }
}
