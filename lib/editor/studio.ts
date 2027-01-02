import { hexToOklch, oklchToHex } from './oklab'
import type { Gradient } from './types'

/** Keep the same order as the shape and surface branches in studio-shader. */
export const shapes = ['Linear', 'Radial', 'Mesh', 'Ribbon'] as const
export const surfaces = [
  'Clean',
  'Grain',
  'Dither',
  'Pixel',
  'Halftone',
  'Ribbed glass',
  'Thread',
  'Smoke',
  'Liquid metal',
  'Silk',
] as const

export type StudioSettings = {
  shape: (typeof shapes)[number]
  surface: (typeof surfaces)[number]
  spread: number
  shift: number
  size: number
  strength: number
}

export const palettes = {
  Daybreak: ['#07080f', '#1f4bff', '#fff0dc', '#ff8f2b', '#e8382c'],
  'OGImg blue': ['#060a1b', '#10268c', '#2440ff', '#3361f5', '#eff5ff'],
  Tangerine: ['#22050a', '#8a1220', '#e8382c', '#ff8f2b', '#ffddb0'],
  Vermilion: ['#07080f', '#1b0809', '#8e1c18', '#ff4a30', '#5a1211'],
  Cobalt: ['#050817', '#0b1f86', '#1f4bff', '#8db0ff', '#edf2ff'],
  'Blue hour': ['#08091a', '#2440ff', '#e6eeff', '#af8bfa', '#5821bd'],
  Citron: ['#042d21', '#057134', '#a1e813', '#e6fb53', '#fff2ab'],
  Plum: ['#ffdfcd', '#fc3668', '#ffe9a6', '#ffa8ca', '#bb86fa'],
}

function preset(
  name: string,
  colors: string[],
  shape: StudioSettings['shape'],
  surface: StudioSettings['surface'],
  phase: number,
  spread: number,
  shift: number,
) {
  const settings: StudioSettings = {
    shape,
    surface,
    spread,
    shift,
    size: 100,
    strength: 100,
  }
  return {
    name,
    settings,
    // Wallpaper seeds run from 0 to 20. Map that interval to one full turn.
    seed: 10 + phase / 18,
    colorways: [
      colors,
      ...Object.values(palettes).filter((item) => item !== colors),
    ],
  }
}

export const studio = {
  'first-light': preset(
    'First Light',
    palettes.Daybreak,
    'Ribbon',
    'Clean',
    0,
    103,
    0,
  ),
  'blue-prism': preset(
    'Blue Prism',
    palettes['OGImg blue'],
    'Radial',
    'Ribbed glass',
    -42,
    94,
    -21,
  ),
  heatwave: preset('Heatwave', palettes.Tangerine, 'Mesh', 'Smoke', 8, 84, 6),
  signal: preset('Signal', palettes.Vermilion, 'Linear', 'Halftone', 5, 72, 0),
}
export type StudioId = keyof typeof studio
export const studioIds = Object.keys(studio) as StudioId[]
export const isStudio = (id: string): id is StudioId =>
  Object.hasOwn(studio, id)

const pick = <T>(items: readonly T[]) =>
  items[Math.floor(Math.random() * items.length)]
const between = (low: number, high: number) =>
  Math.round(low + Math.random() * (high - low))

/** Rotate a whole palette together, preserving its highlights and shadows.
 * Keep the number and position of stops whenever one of them is locked. */
export function shuffleStudio(
  gradient: Gradient,
  keepColors = false,
  fixedSurface?: StudioSettings,
) {
  const palette = pick(Object.values(palettes))
  const hue = between(-180, 180)
  const { stops, locks } = gradient
  const count = locks?.some(Boolean) ? stops.length : palette.length
  const colors = Array.from({ length: count }, (_, i) => {
    if (locks?.[i]) return stops[i]
    const index = Math.round((i * (palette.length - 1)) / (count - 1))
    const [l, c, h] = hexToOklch(palette[index])
    return oklchToHex(l, c, h + hue)
  })
  const shape = pick(shapes)
  const settings: StudioSettings = {
    shape,
    surface: fixedSurface?.surface ?? pick(surfaces),
    spread: between(78, 125),
    shift: between(-13, 12),
    strength: fixedSurface?.strength ?? between(72, 115),
    size: fixedSurface?.size ?? between(72, 145),
  }
  return {
    studio: settings,
    seed:
      10 + (shape === 'Linear' ? between(-65, 65) : between(-180, 180)) / 18,
    gradient: keepColors
      ? gradient
      : {
          type: 'mesh' as const,
          angle: 135,
          stops: colors,
          locks: locks?.slice(0, count),
        },
  }
}
