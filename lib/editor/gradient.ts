import { hexToOklch, oklchToHex } from './oklab'
import type { Gradient, GradientSetting, GradientType, Point } from './types'

export const maxColors = 8

type Setting = {
  label: string
  min: number
  max: number
  reset: number
  unit: string
  /** Turns what the person sets into what the shader reads. */
  uniform: (value: number) => number
}

const setting = (
  label: string,
  reset: number,
  uniform: Setting['uniform'],
  [min, max, unit]: [number, number, string] = [0, 100, '%'],
): Setting => ({ label, reset, uniform, min, max, unit })

const share = (value: number) => value / 100
const radians = (degrees: number) => (degrees * Math.PI) / 180
const same = (value: number) => value
const bothWays: [number, number, string] = [-100, 100, '%']

export const gradientSettings: Record<GradientSetting, Setting> = {
  sharpness: setting('Sharpness', 34, (v) => 1 + v * 0.06),
  warp: setting('Warp', 0, share),
  ripple: setting('Ripple', 20, (v) => 0.3 + v * 0.057),
  swirl: setting('Swirl', 0, (v) => v * 0.04, bothWays),
  scale: setting('Scale', 7, (v) => 0.2 + v * 0.038),
  fold: setting('Fold', 34, (v) => v * 0.06),
  detail: setting('Detail', 3, same, [1, 6, '']),
  contrast: setting('Contrast', 35, (v) => 0.4 + v * 0.026),
  frequency: setting('Frequency', 25, (v) => 0.2 + v * 0.048),
  height: setting('Height', 35, (v) => v * 0.02),
  bands: setting('Bands', 13, (v) => 0.4 + v * 0.046),
  size: setting('Size', 43, (v) => 0.1 + v * 0.015),
  softness: setting('Softness', 75, share),
  variety: setting('Variety', 45, share),
  radius: setting('Radius', 60, (v) => 0.1 + v * 0.024),
  twist: setting('Twist', 0, (v) => v * 0.04, bothWays),
  glass: setting('Ribbed glass', 0, share),
  ribs: setting('Ribs', 18, same, [2, 80, '']),
  glassAngle: setting('Glass angle', 0, radians, [0, 180, '°']),
  pixels: setting('Pixelate', 0, same, [0, 96, ' px']),
  brightness: setting('Brightness', 0, share, bothWays),
  tone: setting('Tone', 0, share, bothWays),
  saturation: setting('Saturation', 100, share, [0, 200, '%']),
  hue: setting('Hue', 0, radians, [-180, 180, '°']),
}

export type GradientStyle = {
  name: string
  /** What can be moved on the canvas: every color, one center, or nothing. */
  moves: 'colors' | 'center' | 'nothing'
  turns: boolean
  /** The settings the shader reads, in the order it reads them. */
  settings: GradientSetting[]
}

export const gradientStyles: Record<GradientType, GradientStyle> = {
  mesh: {
    name: 'Mesh',
    moves: 'colors',
    turns: true,
    settings: ['sharpness', 'warp', 'ripple', 'swirl'],
  },
  fluid: {
    name: 'Fluid',
    moves: 'nothing',
    turns: false,
    settings: ['scale', 'fold', 'detail', 'contrast'],
  },
  silk: {
    name: 'Silk',
    moves: 'nothing',
    turns: true,
    settings: ['frequency', 'height', 'bands'],
  },
  orbs: {
    name: 'Orbs',
    moves: 'colors',
    turns: true,
    settings: ['size', 'softness', 'variety'],
  },
  cloud: {
    name: 'Cloud',
    moves: 'center',
    turns: true,
    settings: ['softness', 'detail'],
  },
  linear: {
    name: 'Linear',
    moves: 'nothing',
    turns: true,
    settings: ['warp', 'ripple'],
  },
  radial: {
    name: 'Radial',
    moves: 'center',
    turns: false,
    settings: ['radius', 'warp', 'ripple'],
  },
  conic: {
    name: 'Conic',
    moves: 'center',
    turns: true,
    settings: ['twist', 'warp', 'ripple'],
  },
}

export const gradientTypes = Object.keys(gradientStyles) as GradientType[]

/** Settings that work on every style, applied after the colors are mixed. */
export const finishSettings: GradientSetting[] = [
  'glass',
  'ribs',
  'glassAngle',
  'pixels',
  'brightness',
  'tone',
  'saturation',
  'hue',
]

export const settingOf = ({ tune }: Gradient, key: GradientSetting) =>
  tune?.[key] ?? gradientSettings[key].reset

export const tuned = (
  gradient: Gradient,
  key: GradientSetting,
  value: number,
): Gradient => ({ ...gradient, tune: { ...gradient.tune, [key]: value } })

/** Whether any finishing setting has been moved. */
export const isFinished = (gradient: Gradient) =>
  finishSettings.some(
    (key) =>
      key !== 'ribs' &&
      key !== 'glassAngle' &&
      settingOf(gradient, key) !== gradientSettings[key].reset,
  )

const clamp = (value: number) => Math.min(1, Math.max(0, value))

function turned({ x, y }: Point, degrees: number): Point {
  const angle = radians(degrees)
  const dx = x - 0.5
  const dy = y - 0.5
  return {
    x: clamp(0.5 + dx * Math.cos(angle) - dy * Math.sin(angle)),
    y: clamp(0.5 + dx * Math.sin(angle) + dy * Math.cos(angle)),
  }
}

/** Where colors go before anyone moves them, at an angle of 135 degrees. */
const anchors: Point[] = [
  { x: 0.04, y: 0.06 },
  { x: 0.96, y: 0.1 },
  { x: 0.9, y: 0.94 },
  { x: 0.05, y: 0.95 },
  { x: 0.54, y: 0.52 },
  { x: 0.5, y: 0.02 },
  { x: 0.02, y: 0.5 },
  { x: 0.98, y: 0.52 },
]

export const pointsOf = ({ stops, points, angle }: Gradient): Point[] =>
  stops.map(
    (_, i) => points?.[i] ?? turned(anchors[i % anchors.length], angle - 135),
  )

export function centerOf({ type, center, angle }: Gradient): Point {
  if (center) return center
  if (type === 'conic' || type === 'cloud') return { x: 0.5, y: 0.5 }
  const turn = radians(angle - 90)
  return { x: 0.5 + Math.cos(turn) * 0.32, y: 0.5 + Math.sin(turn) * 0.42 }
}

export const groundOf = ({ ground }: Gradient) => ground ?? '#0b0b14'

export const setColor = (
  gradient: Gradient,
  index: number,
  color: string,
): Gradient => ({
  ...gradient,
  stops: gradient.stops.map((stop, i) => (i === index ? color : stop)),
})

export const movePoint = (
  gradient: Gradient,
  index: number,
  point: Point,
): Gradient => ({
  ...gradient,
  points: pointsOf(gradient).map((old, i) =>
    i === index ? { x: clamp(point.x), y: clamp(point.y) } : old,
  ),
})

export const toggleLock = (gradient: Gradient, index: number): Gradient => ({
  ...gradient,
  locks: gradient.stops.map((_, i) =>
    i === index ? !gradient.locks?.[i] : Boolean(gradient.locks?.[i]),
  ),
})

/** Adds a color that sits between its neighbors, near the given point. */
export function addColor(gradient: Gradient, point?: Point): Gradient {
  const { stops, locks } = gradient
  if (stops.length >= maxColors) return gradient
  const [light, chroma, hue] = hexToOklch(stops[stops.length - 1])
  const next = oklchToHex(
    Math.min(0.92, light + 0.12),
    Math.max(0.08, chroma),
    (hue + 36) % 360,
  )
  const at = point ?? randomPoints(1, pointsOf(gradient))[0]
  return {
    ...gradient,
    stops: [...stops, next],
    points: [...pointsOf(gradient), { x: clamp(at.x), y: clamp(at.y) }],
    locks: locks && [...locks, false],
  }
}

export function removeColor(gradient: Gradient, index: number): Gradient {
  if (gradient.stops.length <= 2) return gradient
  const keep = (_: unknown, i: number) => i !== index
  return {
    ...gradient,
    stops: gradient.stops.filter(keep),
    points: pointsOf(gradient).filter(keep),
    locks: gradient.locks?.filter(keep),
  }
}

/** Colors trade places. Their positions stay where they are. */
export const reverseColors = (gradient: Gradient): Gradient => ({
  ...gradient,
  stops: gradient.stops.toReversed(),
  locks: gradient.locks?.toReversed(),
})

/** Turning a gradient carries its colors along. */
export const turnTo = (gradient: Gradient, angle: number): Gradient => ({
  ...gradient,
  angle,
  points: gradient.points?.map((point) =>
    turned(point, angle - gradient.angle),
  ),
})

/** How far each hue sits from the first one. */
export const harmonies = {
  neighbors: [0, 25, -25, 50, -50, 12, -12, 38],
  opposites: [0, 180, 20, 200, -20, 160, 10, 190],
  triangle: [0, 120, 240, 20, 140, 260, 0, 120],
  split: [0, 150, 210, 15, 165, 225, -15, 195],
  square: [0, 90, 180, 270, 20, 110, 200, 290],
  single: [0, 4, -4, 8, -8, 2, -2, 6],
}

/** The lightness and the chroma a palette may use. */
export const moods = {
  vivid: { light: [0.55, 0.82], chroma: [0.14, 0.24] },
  pastel: { light: [0.84, 0.95], chroma: [0.04, 0.11] },
  deep: { light: [0.18, 0.5], chroma: [0.08, 0.18] },
  dusk: { light: [0.12, 0.78], chroma: [0.06, 0.2] },
  muted: { light: [0.45, 0.82], chroma: [0.03, 0.09] },
}

export type Harmony = keyof typeof harmonies
export type Mood = keyof typeof moods

const pick = <T>(items: readonly T[]) =>
  items[Math.floor(Math.random() * items.length)]

const between = ([from, to]: number[], at: number) => from + (to - from) * at

/** Shuffles lean on the harmonies that rarely clash. */
const likely: Harmony[] = [
  'neighbors',
  'neighbors',
  'neighbors',
  'split',
  'opposites',
  'single',
  'triangle',
]

/** Clean, bright palettes come up more often than heavy ones. */
const often: Mood[] = [
  'vivid',
  'vivid',
  'vivid',
  'pastel',
  'pastel',
  'dusk',
  'dusk',
  'deep',
  'muted',
]

/** New colors that belong together. Locked ones stay and set the hue. */
export function shuffleColors(
  gradient: Gradient,
  harmony: Harmony = pick(likely),
  mood: Mood = pick(often),
): Gradient {
  const { stops, locks } = gradient
  const kept = stops.find((_, i) => locks?.[i])
  const base = kept ? hexToOklch(kept)[2] : Math.random() * 360
  const { light, chroma } = moods[mood]
  const next = stops.map((stop, i) => {
    if (locks?.[i]) return stop
    // Spread the lightness, or the blend reads as one flat color.
    const step = (i / Math.max(1, stops.length - 1)) * 0.8 + Math.random() * 0.2
    return oklchToHex(
      between(light, mood === 'dusk' ? step : step * 0.4 + Math.random() * 0.6),
      between(chroma, Math.random()),
      (base + harmonies[harmony][i] + (Math.random() - 0.5) * 14 + 720) % 360,
    )
  })
  const [, , hue] = hexToOklch(next[0])
  return {
    ...gradient,
    stops: next,
    ground:
      gradient.type === 'orbs'
        ? mood === 'pastel' || mood === 'muted'
          ? oklchToHex(0.95, 0.02, hue)
          : oklchToHex(0.15, 0.04, hue)
        : gradient.ground,
  }
}

/** Points that keep their distance from each other and from `others`. */
function randomPoints(count: number, others: Point[] = []) {
  const placed: Point[] = []
  for (let i = 0; i < count; i++) {
    let best: Point = { x: 0.5, y: 0.5 }
    let room = -1
    for (let attempt = 0; attempt < 14; attempt++) {
      const point = {
        x: 0.06 + Math.random() * 0.88,
        y: 0.06 + Math.random() * 0.88,
      }
      const gap = Math.min(
        2,
        ...[...others, ...placed].map((other) =>
          Math.hypot(other.x - point.x, other.y - point.y),
        ),
      )
      if (gap <= room) continue
      room = gap
      best = point
    }
    placed.push(best)
  }
  return placed
}

/** The same colors in a new arrangement. */
export const shuffleLayout = (gradient: Gradient): Gradient => ({
  ...gradient,
  seed: Math.round(Math.random() * 1000) / 1000,
  points: randomPoints(gradient.stops.length),
  center: {
    x: 0.2 + Math.random() * 0.6,
    y: 0.15 + Math.random() * 0.75,
  },
  angle:
    gradientStyles[gradient.type].moves === 'nothing'
      ? Math.round(Math.random() * 360)
      : gradient.angle,
})

/** Styles that carry more of a design come up more often. */
const chances: Record<GradientType, number> = {
  mesh: 4,
  fluid: 3,
  silk: 3,
  orbs: 2,
  cloud: 2,
  linear: 1,
  radial: 1,
  conic: 1,
}

const bag = gradientTypes.flatMap((type) =>
  Array<GradientType>(chances[type]).fill(type),
)

/** A setting close to its default. Far from it, few gradients look good. */
function near(key: GradientSetting, reach: number) {
  const { min, max, reset } = gradientSettings[key]
  const value = reset + (Math.random() - 0.5) * (max - min) * reach
  return Math.round(Math.min(max, Math.max(min, value)))
}

/** A new gradient from scratch. Locked colors are kept. */
export function surprise(
  current: Gradient,
  harmony?: Harmony,
  mood?: Mood,
): Gradient {
  const type = pick(bag)
  const locks = current.locks ?? []
  const count = Math.max(
    3 + Math.floor(Math.random() * 3),
    locks.lastIndexOf(true) + 1,
  )
  const stops = Array.from(
    { length: count },
    (_, i) => current.stops[i] ?? current.stops[0],
  )
  const reach = type === 'fluid' ? 0.16 : 0.32
  const tune = Object.fromEntries(
    gradientStyles[type].settings.map((key) => [key, near(key, reach)]),
  )
  const plain: Gradient = {
    type,
    stops,
    angle: 135,
    locks: stops.map((_, i) => Boolean(locks[i])),
    // One in seven is seen through ribbed glass.
    tune: Math.random() < 0.15 ? { ...tune, glass: 50, ribs: 24 } : tune,
  }
  return shuffleLayout(shuffleColors(plain, harmony, mood))
}
