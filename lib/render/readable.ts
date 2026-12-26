import { luminance, mix, rgbToHex } from '../editor/color'
import { backdropInk } from '../editor/create'
import { hexToOklch } from '../editor/oklab'
import { penBlue } from '../editor/scribbles'
import type {
  Box,
  Design,
  Layer,
  MarkLayer,
  ScribbleLayer,
  TextLayer,
} from '../editor/types'
import { renderDesign } from '.'
import { createSurface } from './surface'

type Follower = TextLayer | MarkLayer | ScribbleLayer
type Area = Pick<Box, 'x' | 'y' | 'width' | 'height'>

/** Wide enough to tell light from dark under a line of text. */
const proofWidth = 96
/** Below this, words start to sink into what is behind them. */
const enough = 2.5

/** Black, white, grey and pen blue follow the backdrop. Chosen colors stay. */
const follows = (layer: Layer): layer is Follower =>
  !layer.hidden &&
  ((layer.type === 'text' && !layer.fill) ||
    layer.type === 'mark' ||
    layer.type === 'scribble') &&
  (layer.color === penBlue || hexToOklch(layer.color)[1] < 0.03)

/** Whether a layer lies on a picture or a panel, not on the backdrop itself. */
const isCovered = (layers: Layer[], { x, y }: Layer) =>
  layers.some(
    (below) =>
      !below.hidden &&
      (below.type === 'image' || (below.type === 'shape' && below.fill)) &&
      Math.abs(x - below.x) < below.width / 2 &&
      Math.abs(y - below.y) < below.height / 2,
  )

/** The brightness of every point painted under a box, from dark to light. */
function beneath(design: Design, box: Area) {
  const scale = proofWidth / design.width
  const { canvas, ctx } = createSurface(proofWidth, design.height * scale)
  renderDesign(ctx, design, { scale })
  const left = Math.max(0, Math.floor((box.x - box.width / 2) * scale))
  const top = Math.max(0, Math.floor((box.y - box.height / 2) * scale))
  const right = Math.min(canvas.width, Math.ceil(left + box.width * scale))
  const bottom = Math.min(canvas.height, Math.ceil(top + box.height * scale))
  if (right <= left || bottom <= top) return []
  const { data } = ctx.getImageData(left, top, right - left, bottom - top)
  const tones: number[] = []
  for (let i = 0; i < data.length; i += 4)
    if (data[i + 3] > 200)
      tones.push(luminance(rgbToHex([data[i], data[i + 1], data[i + 2]])))
  // On a see-through canvas nobody knows what will be behind the words.
  if (tones.length < data.length / 8) return []
  return tones.sort((a, b) => a - b)
}

/** The contrast in the hardest fifth of the area, not the average of it. */
function legibility(light: number, tones: number[]) {
  const last = tones.length - 1
  const hard = [tones[Math.floor(last * 0.2)], tones[Math.ceil(last * 0.8)]]
  return Math.min(
    ...hard.map(
      (tone) => (Math.max(light, tone) + 0.05) / (Math.min(light, tone) + 0.05),
    ),
  )
}

const inks = [
  { color: '#0b0b0d', light: luminance('#0b0b0d') },
  { color: '#ffffff', light: 1 },
]

/**
 * The ink that stands out most on a set of tones. On a backdrop that is both
 * light and dark neither is safe, so the one that reads in more places wins.
 */
function inkOn(...areas: number[][]) {
  const worst = (light: number) =>
    Math.min(...areas.map((tones) => legibility(light, tones)))
  const [best, other] = inks.toSorted((a, b) => worst(b.light) - worst(a.light))
  if (worst(best.light) >= 2) return best.color
  const reads = (light: number) =>
    areas.flat().filter((tone) => legibility(light, [tone]) >= 3).length
  return reads(other.light) > reads(best.light) ? other.color : best.color
}

/** The ink for something new that covers `box`, pictures included. */
export function inkUnder(design: Design, box: Area) {
  const tones = beneath(design, box)
  return tones.length ? inkOn(tones) : backdropInk(design.backdrop)
}

/** The ink for something new in the middle of the canvas. */
export const centerInk = (design: Design) =>
  inkUnder(design, {
    x: design.width / 2,
    y: design.height / 2,
    width: design.width * 0.4,
    height: design.height * 0.3,
  })

/** Quieter greys stay quieter than the headline. */
function repaint(color: string, ink: string, tones: number[]) {
  if (color === penBlue) return ink
  const light = luminance(color)
  if (light < 0.03 || light > 0.85) return ink
  const middle = tones[Math.floor(tones.length / 2)] ** (1 / 2.2) * 255
  return mix(ink, rgbToHex([middle, middle, middle]), 0.22)
}

/**
 * After a new backdrop, neutral words that would sink into it turn light or
 * dark. Words on the backdrop turn together, so a design keeps one ink.
 */
export function keepReadable(design: Design): Design {
  const { layers } = design
  const readings = layers.flatMap((layer, index) => {
    if (!follows(layer)) return []
    const below = layers.slice(0, index)
    const tones = beneath({ ...design, layers: below }, layer)
    const alone = isCovered(below, layer)
    return tones.length ? [{ layer, tones, alone }] : []
  })
  const next = new Map<string, string>()
  const groups = [
    readings.filter(({ alone }) => !alone),
    ...readings.filter(({ alone }) => alone).map((reading) => [reading]),
  ]
  for (const group of groups) {
    const sinks = group.some(
      ({ layer, tones }) => legibility(luminance(layer.color), tones) < enough,
    )
    if (!sinks) continue
    const ink = inkOn(...group.map(({ tones }) => tones))
    for (const { layer, tones } of group)
      next.set(layer.id, repaint(layer.color, ink, tones))
  }
  if (!next.size) return design
  return {
    ...design,
    layers: layers.map((layer) =>
      follows(layer) && next.has(layer.id)
        ? { ...layer, color: next.get(layer.id) ?? layer.color }
        : layer,
    ),
  }
}
