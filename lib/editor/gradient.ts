import { hexToOklch, oklchToHex, strongest } from './oklab'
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

/** The shaders know what 0 and 1 mean for each of these. */
export const gradientSettings: Record<GradientSetting, Setting> = {
  sharpness: setting('Sharpness', 34, share),
  warp: setting('Warp', 0, share),
  ripple: setting('Ripple', 20, share),
  swirl: setting('Swirl', 0, share, bothWays),
  scale: setting('Scale', 7, share),
  fold: setting('Fold', 34, share),
  detail: setting('Detail', 3, same, [1, 6, '']),
  contrast: setting('Contrast', 35, share),
  frequency: setting('Frequency', 25, share),
  height: setting('Height', 35, share),
  bands: setting('Bands', 13, share),
  size: setting('Size', 43, share),
  softness: setting('Softness', 75, share),
  variety: setting('Variety', 45, share),
  radius: setting('Radius', 60, share),
  twist: setting('Twist', 0, share, bothWays),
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
  const at = point ?? openSpot(pointsOf(gradient))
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

/**
 * Where on the color wheel a palette gathers, and how far it strays from
 * there, both in degrees. The first place is the hue everything starts from.
 */
export const harmonies = {
  neighbors: { places: [0], stray: 46 },
  opposites: { places: [0, 180], stray: 14 },
  triangle: { places: [0, 120, 240], stray: 10 },
  split: { places: [0, 156, 204], stray: 12 },
  square: { places: [0, 90, 180, 270], stray: 10 },
  single: { places: [0], stray: 5 },
}

/**
 * How light a palette is, and how strong: 1 is the strongest color a screen
 * can show at that lightness. So a yellow and a blue feel equally loud.
 */
export const moods = {
  vivid: { light: [0.58, 0.84], strength: [0.78, 1] },
  pastel: { light: [0.86, 0.95], strength: [0.45, 0.85] },
  deep: { light: [0.2, 0.46], strength: [0.6, 0.95] },
  dusk: { light: [0.14, 0.8], strength: [0.5, 0.85] },
  muted: { light: [0.48, 0.84], strength: [0.16, 0.38] },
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

const shuffled = <T>(items: T[]) =>
  items
    .map((item) => ({ item, order: Math.random() }))
    .sort((one, two) => one.order - two.order)
    .map(({ item }) => item)

/** One number from each equal part of a range, so none of them crowd. */
const spreadOut = ([from, to]: number[], count: number) =>
  Array.from({ length: count }, (_, i) =>
    between([from, to], (i + Math.random()) / count),
  )

/** New colors that belong together. Locked ones stay and set the hue. */
export function shuffleColors(
  gradient: Gradient,
  harmony: Harmony = pick(likely),
  mood: Mood = pick(often),
): Gradient {
  const { stops, locks } = gradient
  const locked = stops.find((_, i) => locks?.[i])
  const start = locked ? hexToOklch(locked)[2] : Math.random() * 360
  const { places, stray } = harmonies[harmony]
  const { light, strength } = moods[mood]
  // Dusk runs from night to light. The others mix their light and dark.
  const inOrder = spreadOut(light, stops.length)
  const lights = mood === 'dusk' ? inOrder : shuffled(inOrder)
  const next = stops.map((stop, i) => {
    if (locks?.[i]) return stop
    const place = places[i % places.length]
    const hue = (start + place + between([-stray, stray], Math.random())) % 360
    const loud = between(strength, Math.random())
    return oklchToHex(lights[i], strongest(lights[i], hue) * loud, hue)
  })
  return {
    ...gradient,
    stops: next,
    ground: groundFor(gradient, next[0], mood),
  }
}

/** Orbs float on a color of their own: paper for soft ones, night for loud. */
function groundFor({ type, ground }: Gradient, color: string, mood: Mood) {
  if (type !== 'orbs') return ground
  const [, , hue] = hexToOklch(color)
  return mood === 'pastel' || mood === 'muted'
    ? oklchToHex(0.96, 0.015, hue)
    : oklchToHex(0.16, 0.035, hue)
}

/** Where there is the most room, for one more color. */
function openSpot(others: Point[]): Point {
  const lines = [0.1, 0.26, 0.42, 0.58, 0.74, 0.9]
  const room = ({ x, y }: Point) =>
    Math.min(...others.map((other) => Math.hypot(other.x - x, other.y - y)))
  return lines
    .flatMap((x) => lines.map((y) => ({ x, y })))
    .reduce((best, spot) => (room(spot) > room(best) ? spot : best))
}

/**
 * Points that fill a board evenly, however many there are. Each step adds the
 * same two fractions, made from the plastic number, which never line up.
 */
function scattered(count: number): Point[] {
  const plastic = 1.32471795724
  const start = { x: Math.random(), y: Math.random() }
  return Array.from({ length: count }, (_, i) => ({
    x: 0.06 + 0.88 * ((start.x + i / plastic) % 1),
    y: 0.06 + 0.88 * ((start.y + i / plastic ** 2) % 1),
  }))
}

/** The same colors in a new arrangement. */
export const shuffleLayout = (gradient: Gradient): Gradient => ({
  ...gradient,
  seed: Math.round(Math.random() * 1000) / 1000,
  points: scattered(gradient.stops.length),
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
