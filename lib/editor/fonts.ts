import type { FontId } from './types'

export const fontGroups = [
  'Sans',
  'Serif',
  'Mono',
  'Display',
  'Pixel',
  'Hand',
] as const

type FontInfo = {
  label: string
  group: (typeof fontGroups)[number]
  weights: number[]
  /** A comfortable starting letter spacing for headlines, in em. */
  tracking: number
}

const range = (from: number, to: number) =>
  Array.from({ length: (to - from) / 100 + 1 }, (_, i) => from + i * 100)

export const fontList: Record<FontId, FontInfo> = {
  host: {
    label: 'Host Grotesk',
    group: 'Sans',
    weights: range(300, 800),
    tracking: -0.045,
  },
  geist: {
    label: 'Geist',
    group: 'Sans',
    weights: range(100, 900),
    tracking: -0.045,
  },
  inter: {
    label: 'Inter',
    group: 'Sans',
    weights: range(100, 900),
    tracking: -0.045,
  },
  grotesk: {
    label: 'Space Grotesk',
    group: 'Sans',
    weights: range(300, 700),
    tracking: -0.045,
  },
  bricolage: {
    label: 'Bricolage Grotesque',
    group: 'Sans',
    weights: range(200, 800),
    tracking: -0.04,
  },
  outfit: {
    label: 'Outfit',
    group: 'Sans',
    weights: range(100, 900),
    tracking: -0.035,
  },
  instrument: {
    label: 'Instrument Serif',
    group: 'Serif',
    weights: [400],
    tracking: -0.02,
  },
  newsreader: {
    label: 'Newsreader',
    group: 'Serif',
    weights: range(200, 800),
    tracking: -0.03,
  },
  playfair: {
    label: 'Playfair Display',
    group: 'Serif',
    weights: range(400, 900),
    tracking: -0.02,
  },
  'dm-serif': {
    label: 'DM Serif Display',
    group: 'Serif',
    weights: [400],
    tracking: -0.02,
  },
  mono: {
    label: 'Geist Mono',
    group: 'Mono',
    weights: range(100, 900),
    tracking: -0.04,
  },
  jetbrains: {
    label: 'JetBrains Mono',
    group: 'Mono',
    weights: range(100, 800),
    tracking: -0.04,
  },
  departure: {
    label: 'Departure Mono',
    group: 'Pixel',
    weights: [400],
    tracking: -0.03,
  },
  unbounded: {
    label: 'Unbounded',
    group: 'Display',
    weights: range(200, 900),
    tracking: -0.04,
  },
  archivo: {
    label: 'Archivo Black',
    group: 'Display',
    weights: [400],
    tracking: -0.04,
  },
  bebas: { label: 'Bebas Neue', group: 'Display', weights: [400], tracking: 0 },
  doto: {
    label: 'Doto',
    group: 'Pixel',
    weights: range(100, 900),
    tracking: -0.03,
  },
  caveat: {
    label: 'Caveat',
    group: 'Hand',
    weights: range(400, 700),
    tracking: 0,
  },
  'dai-viet': {
    label: 'Dai Viet',
    group: 'Hand',
    weights: [400],
    tracking: -0.04,
  },
  manrope: {
    label: 'Manrope',
    group: 'Sans',
    weights: range(200, 800),
    tracking: -0.045,
  },
  figtree: {
    label: 'Figtree',
    group: 'Sans',
    weights: range(300, 900),
    tracking: -0.04,
  },
  'dm-sans': {
    label: 'DM Sans',
    group: 'Sans',
    weights: range(100, 900),
    tracking: -0.045,
  },
  sora: {
    label: 'Sora',
    group: 'Sans',
    weights: range(100, 800),
    tracking: -0.05,
  },
  jakarta: {
    label: 'Plus Jakarta Sans',
    group: 'Sans',
    weights: range(200, 800),
    tracking: -0.045,
  },
  'instrument-sans': {
    label: 'Instrument Sans',
    group: 'Sans',
    weights: range(400, 700),
    tracking: -0.04,
  },
  schibsted: {
    label: 'Schibsted Grotesk',
    group: 'Sans',
    weights: range(400, 900),
    tracking: -0.045,
  },
  fraunces: {
    label: 'Fraunces',
    group: 'Serif',
    weights: range(100, 900),
    tracking: -0.035,
  },
  lora: {
    label: 'Lora',
    group: 'Serif',
    weights: range(400, 700),
    tracking: -0.025,
  },
  garamond: {
    label: 'EB Garamond',
    group: 'Serif',
    weights: range(400, 800),
    tracking: -0.025,
  },
  'young-serif': {
    label: 'Young Serif',
    group: 'Serif',
    weights: [400],
    tracking: -0.03,
  },
  gloock: { label: 'Gloock', group: 'Serif', weights: [400], tracking: -0.02 },
  'space-mono': {
    label: 'Space Mono',
    group: 'Mono',
    weights: [400, 700],
    tracking: -0.05,
  },
  'plex-mono': {
    label: 'IBM Plex Mono',
    group: 'Mono',
    weights: [400, 600],
    tracking: -0.04,
  },
  syne: {
    label: 'Syne',
    group: 'Display',
    weights: range(400, 800),
    tracking: -0.035,
  },
  anton: { label: 'Anton', group: 'Display', weights: [400], tracking: -0.01 },
  bagel: {
    label: 'Bagel Fat One',
    group: 'Display',
    weights: [400],
    tracking: -0.02,
  },
  silkscreen: {
    label: 'Silkscreen',
    group: 'Pixel',
    weights: [400, 700],
    tracking: -0.06,
  },
  shantell: {
    label: 'Shantell Sans',
    group: 'Hand',
    weights: range(300, 800),
    tracking: -0.03,
  },
  gochi: { label: 'Gochi Hand', group: 'Hand', weights: [400], tracking: 0 },
  pasture: {
    label: 'Pasture',
    group: 'Pixel',
    weights: [400],
    tracking: -0.02,
  },
  'pasture-stitch': {
    label: 'Pasture Stitch',
    group: 'Pixel',
    weights: [400],
    tracking: 0,
  },
  'geist-pixel': {
    label: 'Geist Pixel',
    group: 'Pixel',
    weights: [400],
    tracking: -0.03,
  },
  'geist-dots': {
    label: 'Geist Pixel Dots',
    group: 'Pixel',
    weights: [400],
    tracking: -0.03,
  },
  mynerve: { label: 'Mynerve', group: 'Hand', weights: [400], tracking: 0 },
}

export const fontIds = Object.keys(fontList) as FontId[]

export const weightNames: Record<number, string> = {
  100: 'Thin',
  200: 'Extra light',
  300: 'Light',
  400: 'Regular',
  500: 'Medium',
  600: 'Semibold',
  700: 'Bold',
  800: 'Extra bold',
  900: 'Black',
}

export function nearestWeight(font: FontId, weight: number) {
  return fontList[font].weights.reduce((best, option) =>
    Math.abs(option - weight) < Math.abs(best - weight) ? option : best,
  )
}

export type FontPair = {
  name: string
  /** For the largest words, and for everything else. */
  title: FontId
  body: FontId
  weight: number
}

/** Two faces that were tried together and get along. */
export const fontPairs: FontPair[] = [
  { name: 'House', title: 'host', body: 'geist', weight: 600 },
  { name: 'Journal', title: 'instrument', body: 'inter', weight: 400 },
  { name: 'Bakery', title: 'fraunces', body: 'figtree', weight: 600 },
  {
    name: 'Workshop',
    title: 'bricolage',
    body: 'instrument-sans',
    weight: 700,
  },
  { name: 'Poster', title: 'anton', body: 'jakarta', weight: 400 },
  { name: 'Column', title: 'gloock', body: 'dm-sans', weight: 400 },
  { name: 'Gallery', title: 'syne', body: 'manrope', weight: 700 },
  { name: 'Lab', title: 'grotesk', body: 'space-mono', weight: 600 },
  { name: 'Library', title: 'garamond', body: 'schibsted', weight: 500 },
  { name: 'Orbit', title: 'unbounded', body: 'outfit', weight: 600 },
  { name: 'Kiosk', title: 'young-serif', body: 'sora', weight: 400 },
  { name: 'Arcade', title: 'silkscreen', body: 'plex-mono', weight: 400 },
  { name: 'Recess', title: 'bagel', body: 'shantell', weight: 400 },
]
