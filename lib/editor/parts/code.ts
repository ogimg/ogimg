import { getBrand } from '../brands'
import { luminance } from '../color'
import { tones } from '../github'
import { createBrand } from '../logo'
import type { TextLayer } from '../types'
import {
  box,
  disc,
  icon,
  type Part,
  row,
  surface,
  type Theme,
  tile,
} from './kit'

const mono: Partial<TextLayer> = { font: 'mono', tracking: 0 }

/** Every letter of the mono face is this wide, in shares of its size. */
const advance = 0.6

const toneOf = (ink: string) =>
  luminance(ink) > 0.5 ? tones.dark : tones.light

/** A brand's logo on a card, in the version made for its color. */
const logo = (
  id: string,
  x: number,
  y: number,
  size: number,
  { cardInk }: Theme,
) => createBrand(getBrand(id), x, y, size, luminance(cardInk) > 0.5)

const night = '#111217'
const nightLine = '#2a2b33'

const ground = (width: number, height: number) =>
  box(0, 0, width, height, night, {
    radius: 28,
    shadow: 50,
    stroke: nightLine,
    strokeWidth: 1.5,
    name: 'Card',
  })

const rule = ({ cardLine }: Theme, y: number, width: number) =>
  box(36, y, width - 72, 1.5, cardLine, { radius: 0, name: 'Rule' })

/** A word on a small label, sized to fit it. */
const chip = (
  value: string,
  x: number,
  middle: number,
  size: number,
  fill: string,
  color: string,
) => {
  const width = value.length * advance * size + size * 1.5
  return {
    width,
    layers: [
      box(x, middle - size * 0.95, width, size * 1.9, fill, {
        radius: size * 0.6,
        name: 'Label',
      }),
      row(value, x + width / 2, middle, size, color, {
        ...mono,
        align: 'center' as const,
      }),
    ],
  }
}

const change = [
  ['', 'function greet(name) {'],
  ['−', "  return 'Hi ' + name"],
  ['+', '  return greeting(name)'],
  ['', '}'],
] as const

const tree = [
  [0, 'app', true],
  [1, 'layout.tsx', false],
  [1, 'page.tsx', false],
  [0, 'public', true],
  [1, 'og.png', false],
] as const

/** What developers show most: a command, a change, a response, a result. */
export const codeParts: Part[] = [
  {
    id: 'terminal',
    name: 'Terminal',
    group: 'Code',
    build: () => [
      ground(660, 250),
      row('$', 40, 60, 28, '#7d7f8c', mono),
      row('npm run build', 74, 60, 28, '#f2f2f5', mono),
      icon('tick', 50, 124, 24, '#4ade80'),
      row('Compiled in 4.1 s', 76, 124, 27, '#b4b6c2', mono),
      icon('tick', 50, 188, 24, '#4ade80'),
      row('23 pages, no errors', 76, 188, 27, '#b4b6c2', mono),
    ],
  },
  {
    id: 'code-change',
    name: 'Code change',
    group: 'Code',
    build: (theme) => {
      const tone = toneOf(theme.cardInk)
      const dark = tone === tones.dark
      const fills = {
        '': '',
        '−': dark ? '#3a1d22' : '#ffebe9',
        '+': dark ? '#173325' : '#dafbe1',
      }
      const inks = {
        '': theme.cardQuiet,
        '−': tone.removed,
        '+': tone.added,
      }
      return [
        surface(theme, 660, 300),
        row('greet.ts', 36, 46, 24, theme.cardQuiet, mono),
        ...change.flatMap(([sign, code], i) => {
          const y = 104 + i * 50
          return [
            ...(sign
              ? [
                  box(0, y - 25, 660, 50, fills[sign], {
                    radius: 0,
                    name: 'Line',
                  }),
                  row(sign, 36, y, 26, inks[sign], mono),
                ]
              : []),
            row(code, 68, y, 26, sign ? theme.cardInk : inks[sign], mono),
          ]
        }),
      ]
    },
  },
  {
    id: 'api-call',
    name: 'API call',
    group: 'Code',
    build: (theme) => {
      const tone = toneOf(theme.cardInk)
      const verb = chip('POST', 32, 62, 24, tone.added, '#ffffff')
      return [
        surface(theme, 660, 236),
        ...verb.layers,
        row('/v1/images', 52 + verb.width, 62, 30, theme.cardInk, mono),
        rule(theme, 118, 660),
        disc(46, 176, 18, tone.added, { name: 'Good' }),
        row('200 OK', 68, 176, 27, theme.cardInk, mono),
        row('42 ms', 624, 176, 27, theme.cardQuiet, {
          ...mono,
          align: 'right',
        }),
      ]
    },
  },
  {
    id: 'response',
    name: 'JSON',
    group: 'Code',
    build: () => [
      ground(600, 316),
      row('{', 40, 60, 28, '#8b8d9a', mono),
      ...(
        [
          ['"status"', '"ready"', '#9ef0b8'],
          ['"width"', '1200', '#ffc27a'],
          ['"height"', '630', '#ffc27a'],
        ] as const
      ).flatMap(([key, value, color], i) => [
        row(`${key}:`, 74, 110 + i * 50, 28, '#a8b5ff', mono),
        row(value, 74 + (key.length + 2) * 16.8, 110 + i * 50, 28, color, mono),
      ]),
      row('}', 40, 260, 28, '#8b8d9a', mono),
    ],
  },
  {
    id: 'tests',
    name: 'Tests',
    group: 'Code',
    build: (theme) => {
      const tone = toneOf(theme.cardInk)
      return [
        surface(theme, 560, 290),
        row('104 passed', 36, 62, 40, theme.cardInk, { weight: 600 }),
        row('2.3 s', 524, 62, 27, theme.cardQuiet, { align: 'right' }),
        rule(theme, 112, 560),
        ...['Exports at every size', 'Undo after a reload'].flatMap(
          (line, i) => [
            icon('check', 50, 166 + i * 62, 30, tone.added),
            row(line, 82, 166 + i * 62, 29, theme.cardInk),
          ],
        ),
      ]
    },
  },
  {
    id: 'file-tree',
    name: 'Files',
    group: 'Code',
    build: (theme) => [
      surface(theme, 420, 336),
      box(52, 90, 2, 88, theme.cardLine, { radius: 0, name: 'Line' }),
      box(52, 256, 2, 40, theme.cardLine, { radius: 0, name: 'Line' }),
      ...tree.flatMap(([depth, name, folder], i) => {
        const y = 58 + i * 55
        return [
          ...(folder
            ? [
                box(36, y - 13, 32, 26, theme.accent, {
                  radius: 7,
                  name: 'Folder',
                }),
              ]
            : []),
          row(
            name,
            folder ? 86 : 52 + depth * 34,
            y,
            28,
            folder ? theme.cardInk : theme.cardQuiet,
            mono,
          ),
        ]
      }),
    ],
  },
  {
    id: 'table',
    name: 'Table',
    group: 'Code',
    build: (theme) => [
      surface(theme, 520, 330),
      row('users', 36, 56, 31, theme.cardInk, { ...mono, weight: 600 }),
      rule(theme, 100, 520),
      ...(
        [
          ['id', 'uuid'],
          ['email', 'text'],
          ['created_at', 'timestamp'],
          ['plan', 'text'],
        ] as const
      ).flatMap(([name, type], i) => [
        row(name, 36, 140 + i * 48, 26, theme.cardInk, mono),
        row(type, 484, 140 + i * 48, 26, theme.cardQuiet, {
          ...mono,
          align: 'right',
        }),
      ]),
    ],
  },
  {
    id: 'stack',
    name: 'Stack',
    group: 'Code',
    build: (theme) => {
      const size = 30
      const rows = [
        ['typescript', 'react', 'tailwindcss'],
        ['nodedotjs', 'postgresql', 'docker-legacy'],
      ]
      return rows.flatMap((ids, line) => {
        let x = 0
        return ids.flatMap((id) => {
          const name = getBrand(id).name
          const width = name.length * size * 0.56 + 102
          const left = x
          x += width + 14
          return [
            tile(theme, left, line * 82, width, 68, 22),
            logo(id, left + 40, line * 82 + 34, 36, theme),
            row(name, left + 70, line * 82 + 34, size, theme.cardInk, {
              weight: 500,
            }),
          ]
        })
      })
    },
  },
  {
    id: 'logo-row',
    name: 'Logo row',
    group: 'Code',
    build: (theme) =>
      ['nextdotjs', 'supabase', 'figma', 'vercel', 'openai'].flatMap(
        (id, i) => [
          tile(theme, i * 128, 0, 112, 112, 30),
          logo(id, i * 128 + 56, 56, 62, theme),
        ],
      ),
  },
  {
    id: 'versus',
    name: 'Versus',
    group: 'Code',
    build: (theme) => [
      tile(theme, 0, 0, 176, 176, 48),
      logo('bun', 88, 88, 104, theme),
      row('or', 238, 88, 40, theme.quiet, { align: 'center' }),
      tile(theme, 300, 0, 176, 176, 48),
      logo('nodedotjs', 388, 88, 104, theme),
    ],
  },
]
