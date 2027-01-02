import { pageInks } from '@/components/theme/page-inks'
import {
  createDesign,
  createMark,
  createText,
  sceneBackdrop,
} from '@/lib/editor/create'
import type { Design, Layer, SceneId, TextLayer } from '@/lib/editor/types'
import { prepareDesign } from '@/lib/render'

type Side = 'left' | 'center' | 'right'
/** The top of the logo and the name, and the edge they keep to. */
type Place = { y: number; side: Side }
type Clear = 'top' | 'bottom' | 'left' | 'right'

/** Paper stays clear on one side of the print, and the words go there. */
export const places: Record<Clear, Place[]> = {
  bottom: [
    { y: 412, side: 'left' },
    { y: 412, side: 'center' },
    { y: 412, side: 'right' },
  ],
  top: [
    { y: 50, side: 'left' },
    { y: 50, side: 'center' },
    { y: 50, side: 'right' },
  ],
  left: [
    { y: 70, side: 'left' },
    { y: 239, side: 'left' },
    { y: 412, side: 'left' },
  ],
  right: [
    { y: 70, side: 'right' },
    { y: 239, side: 'right' },
    { y: 412, side: 'right' },
  ],
}

type Scenery = { scene: SceneId; clear: Clear[] }

/** Each scene, with the sides it can lose and still be itself. */
export const sceneries: Scenery[] = [
  { scene: 'clouds', clear: ['bottom', 'top', 'left', 'right'] },
  { scene: 'folds', clear: ['bottom', 'top', 'left', 'right'] },
  { scene: 'ridge', clear: ['top', 'left', 'right'] },
  { scene: 'dunes', clear: ['top', 'left', 'right'] },
  { scene: 'alpine', clear: ['top', 'left'] },
  { scene: 'flow', clear: ['top', 'left'] },
  { scene: 'ring', clear: ['bottom', 'top', 'left'] },
  { scene: 'orb', clear: ['top', 'left'] },
]

const margin = 76
/** The logo and the name, side by side. */
const logo = 72
const gap = 20
const nameSize = 84
/** How wide "ogimg" is at that size. */
const nameWidth = 232

function words({ y, side }: Place): Layer[] {
  const edge = { left: margin, center: 600, right: 1200 - margin }[side]
  // The logo and the name are one group, and the group keeps to the edge.
  const nameX = { left: edge + logo + gap, center: 600 + (logo + gap) / 2 }
  const text = (patch: Partial<TextLayer>) =>
    createText({ x: edge, align: side, ...patch })
  const x = side === 'right' ? edge : nameX[side]
  const nameLeft = { left: x, center: x - nameWidth / 2, right: x - nameWidth }
  return [
    createMark({
      id: 'mark',
      mark: 'ogimg',
      name: 'Logo',
      color: '#0b0b0d',
      x: nameLeft[side] - gap - logo / 2,
      y: y + logo / 2 + 9,
      width: logo,
      height: logo,
    }),
    text({
      id: 'name',
      name: 'Name',
      text: 'ogimg',
      x,
      y,
      size: nameSize,
      weight: 600,
      tracking: -0.055,
    }),
    text({
      id: 'line',
      name: 'Line',
      text: 'Your next link preview',
      y: y + 100,
      size: 34,
      font: 'geist',
      weight: 400,
      tracking: -0.02,
      color: '#4a4d5c',
    }),
  ]
}

type Choice = { scene: SceneId; clear: Clear; place: Place; seed: number }

export const coverOf = ({ scene, clear, place, seed }: Choice, ink: string) =>
  createDesign({
    id: 'own-cover',
    name: 'ogimg',
    backdrop: sceneBackdrop(scene, ink, '#f8f9fb', {
      density: 46,
      seed,
      clear,
    }),
    layers: words(place),
  })

/** ogimg's cover: what the canvas opens on, and the card in every app. */
export const ownCover = coverOf(
  { scene: 'ridge', clear: 'top', place: places.top[1], seed: 8 },
  pageInks[0].light,
)

/** Variations that look good in every scene. */
const seeds = [1, 2, 3, 5, 7, 8, 11, 13, 15, 18]

const pick = <T>(items: readonly T[]) =>
  items[Math.floor(Math.random() * items.length)]

/** Another scene, with the words in another corner. */
export function randomCover(ink: string, last?: SceneId) {
  const others = sceneries.filter(({ scene }) => scene !== last)
  const { scene, clear: sides } = pick(others)
  const clear = pick(sides)
  const place = pick(places[clear])
  return coverOf({ scene, clear, place, seed: pick(seeds) }, ink)
}

/**
 * Gives a design the scene and the places of a cover. What someone typed stays,
 * and so does everything they added. Layers they removed do not come back.
 */
export async function rearrange(design: Design, cover: Design) {
  const next = await prepareDesign({
    ...design,
    backdrop: cover.backdrop,
    layers: design.layers.map((layer) => {
      const placed = cover.layers.find(({ id }) => id === layer.id)
      if (!placed) return layer
      return placed.type === 'text' && layer.type === 'text'
        ? { ...placed, text: layer.text }
        : placed
    }),
  })
  // The logo stands beside the name, however long the name is now.
  const name = next.layers.find(({ id }) => id === 'name')
  if (!name) return next
  return {
    ...next,
    layers: next.layers.map((layer) =>
      layer.id === 'mark'
        ? { ...layer, x: name.x - name.width / 2 - gap - logo / 2 }
        : layer,
    ),
  }
}
