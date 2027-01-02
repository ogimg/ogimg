import { prepareDesign } from '../../render'
import { inkUnder } from '../../render/readable'
import { createDesign, createId } from '../create'
import { boundsToBox, scaleLayer, unionBounds } from '../geometry'
import { glassFor, toGlass } from '../glass'
import type { Design, Layer } from '../types'
import { actionParts } from './actions'
import { cardParts } from './cards'
import { codeParts } from './code'
import { designParts } from './design'
import { githubParts } from './github'
import { glassParts } from './glass'
import { graphParts } from './graphs'
import {
  type Finish,
  glassTheme,
  type Part,
  type PartGroup,
  themeOf,
} from './kit'
import { launchParts } from './launch'
import { noteParts } from './notes'
import { proofParts } from './proof'
import { wordParts } from './words'

export type { Finish, Part, PartGroup } from './kit'

export const parts: Part[] = [
  ...wordParts,
  ...proofParts,
  ...actionParts,
  ...cardParts,
  ...noteParts,
  ...glassParts,
  ...githubParts,
  ...graphParts,
  ...codeParts,
  ...designParts,
  ...launchParts,
]

export const partGroups: PartGroup[] = [
  'Words',
  'Launch',
  'Code',
  'GitHub',
  'Design',
  'Graphs',
  'Glass',
  'Notes',
  'Proof',
  'Actions',
  'Cards',
]

/**
 * Builds a component in a design's colors and centers it on the canvas. Its
 * ink depends on what it covers, so it is measured before it is colored.
 */
async function layOut(
  part: Part,
  design: Design,
  finish: Finish,
  scaleFor: (box: { width: number; height: number }) => number,
): Promise<Layer[]> {
  async function build(ink: string) {
    const theme = themeOf(design, ink)
    const layers =
      finish === 'glass'
        ? toGlass(part.build(glassTheme(theme)), (layer) =>
            glassFor(layer, ink),
          )
        : part.build(theme)
    return (await prepareDesign(createDesign({ layers }))).layers
  }
  const middle = { x: design.width / 2, y: design.height / 2 }
  const draft = await build('#0b0b0d')
  const box = boundsToBox(unionBounds(draft))
  const scale = scaleFor(box)
  const ink = inkUnder(design, {
    ...middle,
    width: box.width * scale,
    height: box.height * scale,
  })
  const layers = ink === '#0b0b0d' ? draft : await build(ink)
  return layers.map((layer) =>
    scaleLayer(
      {
        ...layer,
        x: layer.x + middle.x - box.x,
        y: layer.y + middle.y - box.y,
      },
      middle,
      scale,
    ),
  )
}

/** Layers ready to add: sized for this canvas, in its middle, as one group. */
export async function placePart(
  part: Part,
  design: Design,
  finish: Finish = 'solid',
) {
  const layers = await layOut(part, design, finish, ({ width, height }) =>
    Math.min(
      design.width / 1200,
      (design.width * 0.86) / width,
      (design.height * 0.86) / height,
    ),
  )
  const group = { id: createId('group'), name: part.name }
  return layers.map((layer) => ({ ...layer, group }))
}

/** The component on a piece of the design's own backdrop. */
export async function previewPart(
  part: Part,
  design: Design,
  { height = 360, finish = 'solid' as Finish } = {},
): Promise<Design> {
  const tile: Design = {
    ...design,
    id: `part-${part.id}`,
    name: part.name,
    width: 480,
    height,
    layers: [],
  }
  await prepareDesign(tile)
  const layers = await layOut(part, tile, finish, ({ width, height }) =>
    Math.min(0.94, (tile.width * 0.82) / width, (tile.height * 0.76) / height),
  )
  return { ...tile, layers }
}
