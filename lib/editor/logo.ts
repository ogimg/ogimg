import { type Brand, brandAsset, brandOf } from './brands'
import { createImage } from './create'
import { boxBounds, intersects } from './geometry'
import type {
  Box,
  Design,
  ImageLayer,
  Layer,
  MarkId,
  MarkLayer,
  Size,
} from './types'

/** A logo that was uploaded once. Its file is kept with the other uploads. */
export type Logo = { asset: string; ratio: number; name: string }

/** The icons templates use where a brand goes. The rest are just icons. */
const standIns: MarkId[] = [
  'ogimg',
  'ring',
  'peak',
  'bloom',
  'orbit',
  'layers',
  'spark',
  'bolt',
  'terminal',
]

export const isLogo = (layer: Layer): layer is ImageLayer =>
  layer.type === 'image' && layer.logo === true

const isStandIn = (layer: Layer): layer is MarkLayer =>
  layer.type === 'mark' && !layer.paths && standIns.includes(layer.mark)

const area = ({ width, height }: Box) => width * height

/**
 * The layer a logo takes the place of: what is selected, a logo that is there
 * already, or else the icon that stands in for one. Small icons are decoration.
 */
export function logoSpot(design: Design, selection: string[] = []) {
  const shown = design.layers.filter(({ hidden, locked }) => !hidden && !locked)
  const chosen = shown.filter(({ id }) => selection.includes(id))
  // One icon that someone picked can be any icon. In a component it cannot.
  const picked =
    chosen.find(isLogo) ??
    chosen.find((layer) =>
      chosen.length === 1 ? layer.type === 'mark' : isStandIn(layer),
    )
  if (picked) return picked
  // The logos of a tech stack are not the design's own logo.
  const logo = shown.find((layer) => isLogo(layer) && !brandOf(layer.asset))
  if (logo) return logo
  return shown
    .filter(isStandIn)
    .filter(({ width }) => width >= design.width * 0.03)
    .sort((a, b) => area(b) - area(a))[0]
}

/** The largest size of a shape that fits in a box. */
function contain(ratio: number, width: number, height: number) {
  const fitted = Math.min(width, height * ratio)
  return { width: fitted, height: fitted / ratio }
}

/** The first corner with nothing in it, or the top left. */
function freeCorner({ layers, width, height }: Design, size: Size) {
  const margin = Math.min(width, height) * 0.1
  const left = margin + size.width / 2
  const right = width - left
  const top = margin + size.height / 2
  const bottom = height - top
  const taken = layers
    // Something behind everything does not fill a corner.
    .filter((layer) => !layer.hidden && layer.width < width * 0.9)
    .map(boxBounds)
  const corners = [
    { x: left, y: top },
    { x: right, y: top },
    { x: left, y: bottom },
    { x: right, y: bottom },
  ]
  return (
    corners.find((corner) => {
      const spot = boxBounds({ ...corner, ...size, rotation: 0 })
      return !taken.some((box) => intersects(box, spot))
    }) ?? corners[0]
  )
}

/** Puts a logo in a design. It lands small and plain, with no frame around it. */
export function withLogo(
  design: Design,
  { asset, ratio, name }: Logo,
  selection: string[] = [],
) {
  const plain = { asset, ratio, name, logo: true, radius: 0, shadow: 0 }
  const old = logoSpot(design, selection)
  if (old) {
    const layer = createImage({
      ...plain,
      id: old.id,
      x: old.x,
      y: old.y,
      rotation: old.rotation,
      opacity: old.opacity,
      ...(old.group && { group: old.group }),
      ...(old.glass && { glass: old.glass }),
      ...contain(ratio, old.width, old.height),
    })
    const layers = design.layers.map((item) => (item === old ? layer : item))
    return { design: { ...design, layers }, layer }
  }
  const short = Math.min(design.width, design.height)
  const size = contain(ratio, design.width * 0.3, short * 0.13)
  const layer = createImage({ ...plain, ...size, ...freeCorner(design, size) })
  return { design: { ...design, layers: [...design.layers, layer] }, layer }
}

const brandImage = (brand: Brand, onDark: boolean) => ({
  asset: brandAsset(brand, onDark),
  ratio: 1,
  name: brand.name,
  logo: true,
  radius: 0,
  shadow: 0,
})

/** A brand's logo as a layer, by its center. */
export const createBrand = (
  brand: Brand,
  x: number,
  y: number,
  size: number,
  onDark = false,
) => createImage({ ...brandImage(brand, onDark), x, y, width: size })

/**
 * Adds a brand's logo. It takes the place of one layer when that is asked for.
 * Otherwise it lands next to the brand that is selected, so a few in a row
 * make a row.
 */
export function withBrand(
  design: Design,
  brand: Brand,
  { swap, beside }: { swap?: string; beside?: string } = {},
) {
  const old = design.layers.find(({ id }) => id === swap)
  if (old) {
    const size = Math.min(old.width, old.height)
    const layer = {
      ...createBrand(brand, old.x, old.y, size),
      id: old.id,
      rotation: old.rotation,
      opacity: old.opacity,
      ...(old.group && { group: old.group }),
    }
    const layers = design.layers.map((item) => (item === old ? layer : item))
    return { design: { ...design, layers }, layer }
  }
  const isBrand = (layer: Layer) =>
    isLogo(layer) && Boolean(brandOf(layer.asset))
  const last = design.layers.find(
    (layer) => layer.id === beside && isBrand(layer),
  )
  const size = last?.width ?? design.width * 0.1
  const step = size * 1.5
  if (!last) {
    const { width, height } = design
    const layer = createBrand(brand, width / 2, height / 2, size)
    return { design: { ...design, layers: [...design.layers, layer] }, layer }
  }
  // The row it joins: logos as large, as high, and a step from one another.
  const level = design.layers
    .filter(
      (layer) =>
        isBrand(layer) &&
        Math.abs(layer.y - last.y) < 1 &&
        Math.abs(layer.width - size) < 1,
    )
    .sort((one, other) => one.x - other.x)
  const even = level.every(
    ({ x }, i) => !i || Math.abs(x - level[i - 1].x - step) < 1,
  )
  const row = even ? level : [last]
  const middle = (row[0].x + row[row.length - 1].x) / 2
  const full = (row.length + 1) * step > design.width * 0.96
  const layer = createBrand(
    brand,
    full ? middle : row[row.length - 1].x + step / 2,
    full ? last.y + step : last.y,
    size,
  )
  // Everything moves half a step, so the row keeps its middle.
  const moved = new Set(full ? [] : row.map(({ id }) => id))
  const layers = design.layers.map((item) =>
    moved.has(item.id) ? { ...item, x: item.x - step / 2 } : item,
  )
  return { design: { ...design, layers: [...layers, layer] }, layer }
}
