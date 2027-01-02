import { readableInk } from './color'
import { nearestWeight } from './fonts'
import { penBlue, scribbles } from './scribbles'
import type {
  Backdrop,
  Design,
  DrawLayer,
  Effect,
  ImageLayer,
  Layer,
  MarkLayer,
  RedactLayer,
  SceneId,
  ScribbleLayer,
  ShapeLayer,
  Size,
  StepLayer,
  TextLayer,
} from './types'

let counter = 0

/** Unique within a design, and stable enough to key React lists and storage. */
export function createId(prefix = 'layer') {
  counter += 1
  const random = globalThis.crypto?.getRandomValues(new Uint32Array(1))[0] ?? 0
  return `${prefix}-${random.toString(36)}${counter.toString(36)}`
}

const base = {
  x: 600,
  y: 315,
  rotation: 0,
  opacity: 100,
  hidden: false,
  locked: false,
}

export const noEffect: Effect = {
  kind: 'none',
  cell: 4,
  ink: '#17171a',
  paper: '#ffffff',
  color: false,
}

export function createText(patch: Partial<TextLayer> = {}): TextLayer {
  const layer: TextLayer = {
    ...base,
    id: createId(),
    type: 'text',
    name: 'Text',
    text: 'Add a headline',
    font: 'host',
    weight: 600,
    italic: false,
    size: 72,
    lineHeight: 1.05,
    tracking: -0.045,
    align: 'left',
    color: '#0b0b0d',
    sizing: 'hug',
    fill: '',
    width: 0,
    height: 0,
    ...patch,
  }
  return { ...layer, weight: nearestWeight(layer.font, layer.weight) }
}

export function createImage(
  patch: Partial<ImageLayer> & Pick<ImageLayer, 'asset' | 'ratio'>,
): ImageLayer {
  const width = patch.width ?? 720
  return {
    ...base,
    id: createId(),
    type: 'image',
    name: 'Image',
    frame: 'none',
    frameTheme: 'light',
    edge: 14,
    edgeOpacity: 34,
    radius: 16,
    shadow: 40,
    border: 0,
    borderColor: '#ffffff',
    tiltX: 0,
    tiltY: 0,
    flip: false,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    effect: noEffect,
    width,
    height: width / patch.ratio,
    ...patch,
  }
}

export function createShape(patch: Partial<ShapeLayer> = {}): ShapeLayer {
  const shape = patch.shape ?? 'rect'
  const open = shape === 'line' || shape === 'arrow'
  return {
    ...base,
    id: createId(),
    type: 'shape',
    name: {
      rect: 'Rectangle',
      ellipse: 'Ellipse',
      line: 'Line',
      arrow: 'Arrow',
    }[shape],
    shape,
    fill: open ? '' : '#2440ff',
    stroke: open ? '#2440ff' : '',
    strokeWidth: open ? 8 : 0,
    radius: shape === 'rect' ? 20 : 0,
    dashed: false,
    width: 240,
    height: open ? 8 : 240,
    ...patch,
  }
}

export function createMark(patch: Partial<MarkLayer> = {}): MarkLayer {
  return {
    ...base,
    id: createId(),
    type: 'mark',
    name: 'Icon',
    mark: 'spark',
    color: '#0b0b0d',
    width: 96,
    height: 96,
    ...patch,
  }
}

/** A hand-drawn arrow or mark. The height follows the drawing. */
export function createScribble(
  patch: Partial<ScribbleLayer> = {},
): ScribbleLayer {
  const { scribble = 'swoop', width = 120 } = patch
  const { label, box } = scribbles[scribble]
  return {
    ...base,
    id: createId(),
    type: 'scribble',
    name: label,
    scribble,
    color: penBlue,
    strokeWidth: 5,
    flip: false,
    width,
    height: (width * box[3]) / box[2],
    ...patch,
  }
}

/** A pen line. Its points go from 0 to 1 across its own box. */
export function createDraw(patch: Partial<DrawLayer> = {}): DrawLayer {
  return {
    ...base,
    id: createId(),
    type: 'draw',
    name: 'Drawing',
    points: [],
    color: penBlue,
    strokeWidth: 6,
    highlighter: false,
    width: 400,
    height: 200,
    ...patch,
  }
}

export function createStep(patch: Partial<StepLayer> = {}): StepLayer {
  return {
    ...base,
    id: createId(),
    type: 'step',
    name: `Step ${patch.value ?? 1}`,
    value: 1,
    color: '#f5411c',
    width: 56,
    height: 56,
    ...patch,
  }
}

export function createRedact(patch: Partial<RedactLayer> = {}): RedactLayer {
  return {
    ...base,
    id: createId(),
    type: 'redact',
    name: 'Redact',
    mode: 'pixelate',
    amount: 14,
    radius: 8,
    width: 260,
    height: 60,
    ...patch,
  }
}

export const defaultBackdrop: Backdrop = {
  kind: 'solid',
  color: '#ffffff',
  gradient: { type: 'linear', angle: 135, stops: ['#c7d2ff', '#ffd9c7'] },
  wallpaper: 'first-light',
  depth: 60,
  scene: 'clouds',
  density: 60,
  zoom: 100,
  seed: 1,
  asset: '',
  clear: 'none',
  blur: 0,
  effect: {
    kind: 'dither',
    cell: 4,
    ink: '#2440ff',
    paper: '#fafafa',
    color: false,
  },
  pattern: 'none',
  patternColor: '#0b0b0d',
  patternOpacity: 16,
  patternSize: 28,
  light: 'none',
  lightOpacity: 40,
  grain: 0,
  vignette: 0,
}

export function sceneBackdrop(
  scene: SceneId,
  ink: string,
  paper: string,
  patch: Partial<Omit<Backdrop, 'effect'>> & { effect?: Partial<Effect> } = {},
): Backdrop {
  const { effect, ...rest } = patch
  return {
    ...defaultBackdrop,
    kind: 'scene',
    scene,
    ...rest,
    effect: { ...defaultBackdrop.effect, ink, paper, ...effect },
  }
}

export function createDesign(patch: Partial<Design> = {}): Design {
  return {
    version: 2,
    id: createId('design'),
    name: 'Untitled',
    width: 1200,
    height: 630,
    backdrop: defaultBackdrop,
    layers: [],
    ...patch,
  }
}

/** True for a canvas nobody has touched yet. */
export const isBlank = ({ layers, backdrop }: Design) =>
  layers.length === 0 &&
  backdrop.kind === defaultBackdrop.kind &&
  backdrop.color === defaultBackdrop.color &&
  backdrop.pattern === 'none' &&
  backdrop.light === 'none'

/** The color a new text or icon layer should use to stay legible. */
export function backdropPaper(backdrop: Backdrop) {
  if (backdrop.kind === 'scene') return backdrop.effect.paper || '#ffffff'
  const { print } = backdrop
  if (backdrop.kind === 'wallpaper' && print && print.kind !== 'none')
    if (!print.color && print.paper) return print.paper
  if (backdrop.kind === 'gradient' || backdrop.kind === 'wallpaper')
    return backdrop.gradient.stops[0]
  if (backdrop.kind === 'image') return '#17171a'
  return backdrop.kind === 'solid' ? backdrop.color : '#ffffff'
}

export const backdropInk = (backdrop: Backdrop) =>
  readableInk(backdropPaper(backdrop))

const fitScale = ({ width, height }: Size) =>
  Math.min(width / 1200, height / 630)

/**
 * Moves a design to another canvas size. The scale depends only on the two
 * sizes, so switching back and forth returns every layer to where it began.
 */
export function resizeDesign(design: Design, { width, height }: Size): Design {
  const size = { width, height }
  const scale = fitScale(size) / fitScale(design)
  return {
    ...design,
    ...size,
    layers: design.layers.map((layer) => {
      const next: Layer = {
        ...layer,
        x: size.width / 2 + (layer.x - design.width / 2) * scale,
        y: size.height / 2 + (layer.y - design.height / 2) * scale,
        width: layer.width * scale,
        height: layer.height * scale,
      }
      if (next.type === 'text') next.size *= scale
      if ('radius' in next) next.radius *= scale
      if ('strokeWidth' in next) next.strokeWidth *= scale
      if ('edge' in next) next.edge *= scale
      return next
    }),
  }
}

/** Gives every layer and the design a fresh id. */
export function cloneDesign(
  design: Design,
  patch: Partial<Design> = {},
): Design {
  return {
    ...design,
    id: createId('design'),
    layers: design.layers.map((layer) => ({ ...layer, id: createId() })),
    ...patch,
  }
}
