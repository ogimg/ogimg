import { luminance, mix, readableInk } from '../color'
import { createMark, createShape, createText } from '../create'
import { hexToOklch, oklchToHex } from '../oklab'
import type { Design, Layer, MarkId, ShapeLayer, TextLayer } from '../types'

/** The colors a component is made in, read from the design it joins. */
export type Theme = {
  /** On the backdrop itself. */
  ink: string
  quiet: string
  accent: string
  onAccent: string
  /** On a card, and for the parts inside one. */
  card: string
  cardInk: string
  cardQuiet: string
  cardLine: string
  cardTile: string
}

export type PartGroup =
  | 'Words'
  | 'Proof'
  | 'Actions'
  | 'Cards'
  | 'Notes'
  | 'Glass'
  | 'GitHub'
  | 'Code'
  | 'Design'
  | 'Launch'
  | 'Graphs'

/** What the panels and buttons of a component are made of. */
export type Finish = 'solid' | 'glass'

export type Part = {
  id: string
  name: string
  group: PartGroup
  build: (theme: Theme) => Layer[]
}

const defaultAccent = '#2440ff'

/** The liveliest color already in the design, if it can carry a button. */
function accentOf({ subject, backdrop }: Design) {
  if (subject?.accent) return subject.accent
  const { kind, gradient, effect } = backdrop
  const candidates =
    kind === 'gradient' || kind === 'wallpaper'
      ? gradient.stops
      : kind === 'scene'
        ? [effect.ink]
        : []
  const [best] = candidates
    .map((color) => ({ color, lch: hexToOklch(color) }))
    .filter(({ lch: [light, chroma] }) => chroma > 0.11 && light < 0.72)
    .sort((a, b) => b.lch[1] - a.lch[1])
  return best?.color ?? defaultAccent
}

/** Lifts a deep accent off a dark design, and calms a pale one on a light. */
function visible(accent: string, dark: boolean) {
  const [light, chroma, hue] = hexToOklch(accent)
  if (dark && light < 0.6) return oklchToHex(0.64, Math.max(chroma, 0.16), hue)
  if (!dark && light > 0.7) return oklchToHex(0.58, Math.max(chroma, 0.14), hue)
  return accent
}

export function themeOf(design: Design, ink: string): Theme {
  const dark = luminance(ink) > 0.5
  const card = dark ? '#18181d' : '#ffffff'
  const cardInk = dark ? '#f5f5f7' : '#0b0b0d'
  const accent = visible(accentOf(design), dark)
  return {
    ink,
    quiet: mix(ink, dark ? '#17171d' : '#ffffff', 0.34),
    accent,
    onAccent: readableInk(accent),
    card,
    cardInk,
    cardQuiet: mix(cardInk, card, 0.42),
    cardLine: mix(cardInk, card, 0.9),
    cardTile: mix(cardInk, card, 0.94),
  }
}

/** On glass the backdrop shows through, so its ink is the ink of the card. */
export function glassTheme(theme: Theme): Theme {
  const { ink } = theme
  const dark = luminance(ink) > 0.5
  const quiet = mix(ink, dark ? '#0b0b0d' : '#ffffff', 0.2)
  return {
    ...theme,
    quiet,
    card: '#ffffff',
    cardInk: ink,
    cardQuiet: quiet,
    cardLine: mix(ink, '#8f8f9b', 0.6),
    cardTile: dark ? '#5d6480' : '#ffffff',
  }
}

const body: Partial<TextLayer> = {
  font: 'geist',
  weight: 400,
  tracking: -0.015,
  lineHeight: 1.35,
}

/** A headline, placed by its aligned edge and top. */
export const title = (
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  patch: Partial<TextLayer> = {},
) =>
  createText({
    text,
    x,
    y,
    size,
    color,
    lineHeight: 1.04,
    name: text.split('\n')[0],
    ...patch,
  })

/** Smaller words, placed the same way. */
export const words = (
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  patch: Partial<TextLayer> = {},
) => title(text, x, y, size, color, { ...body, ...patch })

/** One line of words, centered on a height. For rows and buttons. */
export const row = (
  text: string,
  x: number,
  middle: number,
  size: number,
  color: string,
  patch: Partial<TextLayer> = {},
) =>
  words(text, x, middle - (size * 1.3) / 2, size, color, {
    lineHeight: 1.3,
    ...patch,
  })

export const box = (
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  patch: Partial<ShapeLayer> = {},
) =>
  createShape({
    x: x + width / 2,
    y: y + height / 2,
    width,
    height,
    fill,
    name: 'Panel',
    ...patch,
  })

/** A round shape by its center. */
export const disc = (
  x: number,
  y: number,
  size: number,
  fill: string,
  patch: Partial<ShapeLayer> = {},
) =>
  createShape({
    shape: 'ellipse',
    x,
    y,
    width: size,
    height: size,
    fill,
    name: 'Circle',
    ...patch,
  })

export const icon = (
  mark: MarkId,
  x: number,
  y: number,
  size: number,
  color: string,
) =>
  createMark({
    mark,
    x,
    y,
    width: size,
    height: size,
    color,
    name: mark[0].toUpperCase() + mark.slice(1),
  })

/** The surface cards are made on. */
export const surface = (
  { card, cardLine }: Theme,
  width: number,
  height: number,
  patch: Partial<ShapeLayer> = {},
) =>
  box(0, 0, width, height, card, {
    radius: 28,
    shadow: 42,
    stroke: cardLine,
    strokeWidth: 1.5,
    name: 'Card',
    ...patch,
  })

/** A small card for one icon or word, standing on the backdrop itself. */
export const tile = (
  { card, cardLine }: Theme,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) =>
  box(x, y, width, height, card, {
    radius,
    shadow: 12,
    stroke: cardLine,
    strokeWidth: 1.5,
    name: 'Tile',
  })

/** Someone's initials in a circle. */
export const face = (
  initials: string,
  x: number,
  y: number,
  size: number,
  fill: string,
  patch: Partial<ShapeLayer> = {},
) => [
  disc(x, y, size, fill, { name: 'Avatar', ...patch }),
  row(initials, x, y, size * 0.36, readableInk(fill), {
    align: 'center',
    weight: 600,
  }),
]

/** Five colors that sit well together, starting from the accent. */
export const family = (accent: string) => [
  accent,
  mix(accent, '#ffffff', 0.42),
  mix(accent, '#0b0b0d', 0.45),
  mix(accent, '#ffb38a', 0.7),
  mix(accent, '#ffffff', 0.72),
]
