import { noEffect } from '../create'
import type { Layer, MarkId, TextLayer } from '../types'
import {
  backdrop,
  block,
  caption,
  icon,
  type Template,
  template,
  text,
} from './kit'

const plain = (color: string) =>
  backdrop({ kind: 'solid', color, effect: noEffect })

const say = (
  value: string,
  x: number,
  y: number,
  size: number,
  color: string,
  patch: Partial<TextLayer> = {},
) =>
  text(value, x, y, size, {
    weight: 540,
    tracking: -0.055,
    lineHeight: 1.02,
    color,
    ...patch,
  })

const small = (
  value: string,
  x: number,
  y: number,
  color: string,
  patch: Partial<TextLayer> = {},
) => text(value, x, y, 32, { ...caption, color, ...patch })

/** An arrow with a name, as in an editor many people share. */
const pointer = (
  name: string,
  x: number,
  y: number,
  width: number,
  color: string,
): Layer[] => [
  icon('cursor', x, y, 56, color),
  block(x + 42, y + 52, width, 64, color, { name: 'Name', radius: 20 }),
  small(name, x + 42 + width / 2, y + 63, '#ffffff', {
    align: 'center',
    weight: 500,
  }),
]

const red = '#ff4d4f'
/** A thin line with two ends and its length on a label. */
const measure = (
  x: number,
  y: number,
  length: number,
  upright = false,
): Layer[] => {
  const part = (a: number, b: number, w: number, h: number) =>
    block(a, b, w, h, red, { name: 'Measure', radius: 0 })
  const middle = length / 2
  return [
    ...(upright
      ? [
          part(x, y, 3, length),
          part(x - 12, y, 27, 3),
          part(x - 12, y + length - 3, 27, 3),
        ]
      : [
          part(x, y, length, 3),
          part(x, y - 12, 3, 27),
          part(x + length - 3, y - 12, 3, 27),
        ]),
    block(
      upright ? x - 47 : x + middle - 48,
      upright ? y + middle - 30 : y - 29,
      96,
      60,
      red,
      { name: 'Value', radius: 18 },
    ),
    small(
      String(length),
      upright ? x + 1 : x + middle,
      upright ? y + middle - 21 : y - 20,
      '#ffffff',
      { align: 'center', weight: 600 },
    ),
  ]
}

const tokens = [
  ['Ink', '#15161a'],
  ['Sky', '#2f6bff'],
  ['Mint', '#2fc08f'],
  ['Sun', '#ffc53d'],
  ['Coral', '#ff6a4d'],
] as const

const set: MarkId[] = [
  'search',
  'bell',
  'chat',
  'heart',
  'user',
  'globe',
  'copy',
  'star',
  'moon',
  'bolt',
  'plus',
  'layers',
  'play',
  'check',
  'drop',
  'clover',
  'branch',
  'quote',
  'command',
  'arrow',
]

/** For systems, files, type and the people who draw them. */
export const design: Template[] = [
  template('color-tokens', 'Color tokens', 'Portfolio', plain('#ffffff'), [
    say('Five colors, no more', 72, 62, 104, '#15161a'),
    ...tokens.flatMap(([name, color], i) => [
      block(72 + i * 216, 252, 192, 212, color, { name, radius: 40 }),
      small(name, 78 + i * 216, 482, '#15161a', { weight: 500 }),
      text(color, 78 + i * 216, 528, 26, {
        font: 'mono',
        weight: 400,
        tracking: -0.02,
        color: '#8a8d97',
      }),
    ]),
  ]),
  template('typeface', 'Typeface', 'Portfolio', plain('#f6f6f4'), [
    say('Aa', 52, 40, 520, '#121212', { weight: 560, lineHeight: 1 }),
    small('Host Grotesk', 1128, 74, '#121212', {
      align: 'right',
      weight: 500,
    }),
    ...(
      [
        ['Light', 300],
        ['Regular', 400],
        ['Medium', 500],
        ['Bold', 700],
      ] as const
    ).map(([name, weight], i) =>
      text(name, 1128, 316 + i * 62, 48, {
        weight,
        align: 'right',
        tracking: -0.035,
        lineHeight: 1,
        color: '#121212',
      }),
    ),
  ]),
  template('together', 'Together', 'Portfolio', plain('#ffffff'), [
    say('Design it\ntogether', 600, 142, 172, '#121317', {
      align: 'center',
      lineHeight: 0.98,
    }),
    ...pointer('Mira', 84, 74, 118, '#2f6bff'),
    ...pointer('Jonas', 884, 426, 136, '#ff5a3c'),
  ]),
  template('anatomy', 'Anatomy', 'Portfolio', plain('#f5f6fa'), [
    block(360, 222, 480, 144, '#2440ff', { name: 'Button', radius: 44 }),
    say('Continue', 600, 263, 60, '#ffffff', {
      align: 'center',
      tracking: -0.035,
    }),
    ...measure(360, 156, 480),
    ...measure(290, 222, 144, true),
    small('Anatomy of a button', 600, 470, '#121317', {
      align: 'center',
      size: 40,
      weight: 500,
    }),
  ]),
  template('icon-set', 'Icon set', 'Portfolio', plain('#ffffff'), [
    say('Quiet\nicons', 72, 62, 124, '#121317'),
    small('Drawn on 24 pixels', 77, 524, '#8a8d97'),
    ...set.map((mark, i) =>
      icon(
        mark,
        606 + (i % 5) * 117,
        82 + Math.floor(i / 5) * 136,
        54,
        i === 7 ? '#2440ff' : '#121317',
      ),
    ),
  ]),
]
