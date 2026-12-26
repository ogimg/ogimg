import type { FontId } from './types'

type FontInfo = {
  label: string
  group: 'Sans' | 'Serif' | 'Mono' | 'Display'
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
    group: 'Mono',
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
    group: 'Display',
    weights: range(100, 900),
    tracking: -0.03,
  },
  caveat: {
    label: 'Caveat',
    group: 'Display',
    weights: range(400, 700),
    tracking: 0,
  },
}

export const fontGroups = ['Sans', 'Serif', 'Mono', 'Display'] as const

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
