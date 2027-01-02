import { luminance } from './color'
import { hexToOklch } from './oklab'
import type {
  Glass,
  ImageLayer,
  Layer,
  MarkLayer,
  ShapeLayer,
  TextLayer,
} from './types'

/** Clear in the middle, with an edge that bends. For tiles, pills and icons. */
export const clearGlass: Glass = { edge: 46, bend: 62, frost: 10, tint: 10 }

/** Milkier, for a surface that words are read on. */
export const frostedGlass: Glass = { edge: 24, bend: 54, frost: 46, tint: 34 }

type GlassLayer = ShapeLayer | MarkLayer | TextLayer | ImageLayer

/** Anything with an outline can be glass. A line or a photo cannot. */
export const canBeGlass = (layer: Layer): layer is GlassLayer =>
  layer.type === 'mark' ||
  layer.type === 'text' ||
  (layer.type === 'image' && layer.logo === true) ||
  (layer.type === 'shape' &&
    (layer.shape === 'rect' || layer.shape === 'ellipse'))

const holds = (outer: Layer, inner: Layer) =>
  Math.abs(outer.x - inner.x) * 2 <= outer.width - inner.width + 1 &&
  Math.abs(outer.y - inner.y) * 2 <= outer.height - inner.height + 1

/**
 * The surfaces a component stands on: its shapes that lie on no other shape.
 * Those turn to glass, and what is on them stays as it is.
 */
export function plates(layers: Layer[]) {
  const shapes = layers.filter(
    (layer): layer is ShapeLayer =>
      layer.type === 'shape' && canBeGlass(layer) && Boolean(layer.fill),
  )
  return shapes.filter(
    (shape, index) =>
      !shapes.some(
        (other, at) =>
          other !== shape &&
          holds(other, shape) &&
          !(holds(shape, other) && at > index),
      ),
  )
}

/**
 * The glass that suits a surface. Small ones stay clear, ones to read on are
 * frosted, and a colored button keeps enough of its color to be found.
 */
export function glassFor({ fill, width, height }: ShapeLayer, ink: string) {
  const small = Math.min(width, height) < 130
  const glass = small ? clearGlass : frostedGlass
  const [light, chroma] = hexToOklch(fill)
  if (chroma > 0.06 || light < 0.3) return { ...glass, tint: 62 }
  return luminance(ink) > 0.5 ? { ...glass, tint: small ? 8 : 12 } : glass
}

/** Turns the surfaces of a component to glass. Glass it already has stays. */
export function toGlass(
  layers: Layer[],
  make: (plate: ShapeLayer) => Glass,
): Layer[] {
  const found = new Map(plates(layers).map((plate) => [plate.id, plate]))
  return layers.map((layer) => {
    const plate = found.get(layer.id)
    return plate && !plate.glass ? { ...plate, glass: make(plate) } : layer
  })
}
