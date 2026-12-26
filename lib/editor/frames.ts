import type { FrameKind, ImageLayer } from './types'

export const frameNames: Record<FrameKind, string> = {
  none: 'None',
  glass: 'Glass',
  card: 'Card',
  stack: 'Stack',
  fan: 'Fan',
}

export const frameKinds = Object.keys(frameNames) as FrameKind[]

/** Frames with a border whose width can be set. */
export const hasEdge = (frame: FrameKind) =>
  frame === 'glass' || frame === 'card'

type Framed = Pick<ImageLayer, 'frame' | 'edge' | 'width' | 'ratio'>

/** Space the frame takes around the picture. */
export function frameInsets({
  frame,
  edge,
  width,
}: Pick<Framed, 'frame' | 'edge' | 'width'>) {
  const side = hasEdge(frame) ? edge : 0
  return {
    top: frame === 'stack' ? width * 0.056 : side,
    right: side,
    bottom: side,
    left: side,
  }
}

/** The layer height that shows the whole picture, uncropped. */
export function framedHeight(layer: Framed) {
  const inset = frameInsets(layer)
  const inner = layer.width - inset.left - inset.right
  return inner / layer.ratio + inset.top + inset.bottom
}

/** Changes the frame or its border and keeps the picture uncropped. */
export function withFrame(
  layer: ImageLayer,
  change: Partial<Pick<ImageLayer, 'frame' | 'edge'>>,
): ImageLayer {
  const next = { ...layer, ...change }
  return { ...next, height: framedHeight(next) }
}
