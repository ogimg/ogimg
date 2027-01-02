import { getAsset } from '../editor/assets'
import { brandAsset, brandOf } from '../editor/brands'
import { luminance, rgbToHex } from '../editor/color'
import { hexToOklch } from '../editor/oklab'
import type { Design, ImageLayer } from '../editor/types'
import { inkUnder } from './readable'
import { createSurface } from './surface'

const proof = 48

/** How light a one-color logo is, or nothing when it has colors to keep. */
function toneOf(asset: string) {
  const image = getAsset(asset)
  if (!image) return null
  const { ctx } = createSurface(proof, proof)
  ctx.drawImage(image, 0, 0, proof, proof)
  const { data } = ctx.getImageData(0, 0, proof, proof)
  const tones: number[] = []
  let clear = 0
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 40) clear++
    if (data[i + 3] < 200) continue
    const color = rgbToHex([data[i], data[i + 1], data[i + 2]])
    const [light, chroma] = hexToOklch(color)
    if (chroma > 0.05) return null
    tones.push(light)
  }
  // A logo on a tile of its own brings its own background.
  if (!tones.length || clear < proof) return null
  const spread = Math.max(...tones) - Math.min(...tones)
  return spread < 0.35 ? tones.reduce((a, b) => a + b) / tones.length : null
}

/** A black logo turns white on a dark backdrop, and the other way around. */
export function logoInk(design: Design, layer: ImageLayer) {
  const tone = toneOf(layer.asset)
  if (tone === null) return undefined
  const index = design.layers.findIndex(({ id }) => id === layer.id)
  const below = { ...design, layers: design.layers.slice(0, index) }
  const ink = inkUnder(below, layer)
  return luminance(ink) > 0.5 === tone > 0.6 ? undefined : ink
}

/** Gives the logos of brands the version made for what is behind them. */
export function matchBrands(design: Design): Design {
  let changed = false
  const layers = design.layers.map((layer, index) => {
    if (layer.type !== 'image' || layer.hidden) return layer
    const brand = brandOf(layer.asset)
    if (!brand?.dark) return layer
    const below = { ...design, layers: design.layers.slice(0, index) }
    const asset = brandAsset(brand, luminance(inkUnder(below, layer)) > 0.5)
    if (asset === layer.asset) return layer
    changed = true
    return { ...layer, asset }
  })
  return changed ? { ...design, layers } : design
}
