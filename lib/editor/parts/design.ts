import { mix } from '../color'
import type { MarkId } from '../types'
import { box, disc, icon, type Part, row, surface, tile, title } from './kit'

const swatches = [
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
]

/** An arrow with someone's name, as in an editor many people share. */
const pointer = (name: string, x: number, y: number, color: string) => {
  const width = name.length * 15 + 44
  return [
    icon('cursor', x, y, 44, color),
    box(x + 18, y + 20, width, 50, color, { radius: 16, name: 'Name' }),
    row(name, x + 18 + width / 2, y + 45, 26, '#ffffff', {
      align: 'center',
      weight: 500,
    }),
  ]
}

/** What designers show most: color, type, and the tools around them. */
export const designParts: Part[] = [
  {
    id: 'palette',
    name: 'Palette',
    group: 'Design',
    build: ({ ink, quiet, cardLine }) =>
      swatches.flatMap(([name, color], i) => [
        box(i * 134, 0, 120, 150, color, {
          radius: 24,
          stroke: i ? '' : cardLine,
          strokeWidth: i ? 0 : 1.5,
          name,
        }),
        row(name, i * 134 + 4, 182, 27, ink, { weight: 500 }),
        row(color, i * 134 + 4, 214, 22, quiet, {
          font: 'mono',
          tracking: -0.02,
        }),
      ]),
  },
  {
    id: 'ramp',
    name: 'Shades',
    group: 'Design',
    build: ({ accent, quiet }) =>
      [0.9, 0.74, 0.56, 0.36, 0.16, 0, 0.24, 0.46].flatMap((amount, i) => [
        box(
          i * 86,
          0,
          78,
          78,
          mix(accent, i < 6 ? '#ffffff' : '#0b0b0d', amount),
          { radius: 18, name: 'Shade' },
        ),
        row(String((i + 1) * 100), i * 86 + 39, 106, 22, quiet, {
          align: 'center',
        }),
      ]),
  },
  {
    id: 'typeface',
    name: 'Typeface',
    group: 'Design',
    build: (theme) => [
      surface(theme, 600, 300),
      title('Aa', 34, 46, 190, theme.cardInk, {
        weight: 560,
        lineHeight: 1,
        tracking: -0.05,
      }),
      row('Host Grotesk', 318, 92, 33, theme.cardInk, { weight: 600 }),
      ...(
        [
          ['Regular', 400],
          ['Medium', 500],
          ['Bold', 700],
        ] as const
      ).map(([name, weight], i) =>
        row(name, 318, 146 + i * 44, 28, theme.cardQuiet, {
          font: 'host',
          weight,
        }),
      ),
    ],
  },
  {
    id: 'type-scale',
    name: 'Type scale',
    group: 'Design',
    build: ({ ink, quiet }) =>
      (
        [
          ['Title', 76, 44],
          ['Heading', 50, 128],
          ['Body', 32, 192],
          ['Caption', 24, 240],
        ] as const
      ).flatMap(([name, size, y]) => [
        row(String(size), 0, y, 24, quiet, { font: 'mono', tracking: 0 }),
        row(name, 70, y, size, ink, {
          font: 'host',
          weight: size > 40 ? 560 : 450,
          tracking: size > 40 ? -0.045 : -0.02,
        }),
      ]),
  },
  {
    id: 'selected',
    name: 'Selected',
    group: 'Design',
    build: ({ ink, accent }) => [
      title('Headline', 220, 24, 92, ink, {
        align: 'center',
        weight: 560,
        lineHeight: 1,
      }),
      box(0, 0, 440, 140, '', {
        radius: 0,
        stroke: accent,
        strokeWidth: 3,
        name: 'Selection',
      }),
      ...[
        [0, 0],
        [440, 0],
        [0, 140],
        [440, 140],
      ].map(([x, y]) =>
        box(x - 8, y - 8, 16, 16, '#ffffff', {
          radius: 3,
          stroke: accent,
          strokeWidth: 3,
          name: 'Handle',
        }),
      ),
      box(160, 160, 120, 40, accent, { radius: 12, name: 'Size' }),
      row('440 × 140', 220, 180, 20, '#ffffff', {
        align: 'center',
        weight: 500,
      }),
    ],
  },
  {
    id: 'pointers',
    name: 'Cursors',
    group: 'Design',
    build: () => [
      ...pointer('Mira', 30, 30, '#2f6bff'),
      ...pointer('Jonas', 210, 120, '#ff5a3c'),
      ...pointer('You', 380, 24, '#0fa37f'),
    ],
  },
  {
    id: 'comment',
    name: 'Comment',
    group: 'Design',
    build: (theme) => [
      disc(36, 36, 72, theme.accent, { name: 'Pin', shadow: 20 }),
      box(0, 36, 36, 36, theme.accent, { radius: 6, name: 'Pin' }),
      row('3', 36, 36, 32, theme.onAccent, { align: 'center', weight: 600 }),
      box(92, 0, 430, 128, theme.card, {
        radius: 28,
        shadow: 36,
        stroke: theme.cardLine,
        strokeWidth: 1.5,
        name: 'Card',
      }),
      row('Mira', 124, 42, 27, theme.cardInk, { weight: 600 }),
      row('now', 490, 42, 23, theme.cardQuiet, { align: 'right' }),
      row('A little more air here?', 124, 86, 28, theme.cardInk),
    ],
  },
  {
    id: 'measures',
    name: 'Measures',
    group: 'Design',
    build: ({ accent, onAccent }) => {
      const red = '#ff4d4f'
      return [
        box(70, 60, 360, 104, accent, { radius: 30, name: 'Button' }),
        row('Continue', 250, 112, 40, onAccent, {
          align: 'center',
          weight: 600,
        }),
        box(70, 24, 360, 2, red, { radius: 0, name: 'Measure' }),
        box(70, 16, 2, 18, red, { radius: 0, name: 'Measure' }),
        box(428, 16, 2, 18, red, { radius: 0, name: 'Measure' }),
        box(218, 6, 64, 38, red, { radius: 11, name: 'Value' }),
        row('360', 250, 25, 22, '#ffffff', { align: 'center', weight: 600 }),
        box(34, 60, 2, 104, red, { radius: 0, name: 'Measure' }),
        box(26, 60, 18, 2, red, { radius: 0, name: 'Measure' }),
        box(26, 162, 18, 2, red, { radius: 0, name: 'Measure' }),
        box(4, 93, 62, 38, red, { radius: 11, name: 'Value' }),
        row('104', 35, 112, 22, '#ffffff', { align: 'center', weight: 600 }),
      ]
    },
  },
  {
    id: 'icon-set',
    name: 'Icon set',
    group: 'Design',
    build: (theme) =>
      set.flatMap((mark, i) => {
        const x = (i % 6) * 108
        const y = Math.floor(i / 6) * 108
        const on = i === 3
        return [
          on
            ? box(x, y, 96, 96, theme.accent, { radius: 26, name: 'Tile' })
            : tile(theme, x, y, 96, 96, 26),
          icon(mark, x + 48, y + 48, 42, on ? theme.onAccent : theme.cardInk),
        ]
      }),
  },
]
