import { mix } from '../color'
import { arc, curve, donut } from '../graphs'
import { box, disc, type Part, row, surface, type Theme, title } from './kit'

const rising = [0.1, 0.22, 0.18, 0.36, 0.33, 0.52, 0.48, 0.7, 0.92]
const before = [0.3, 0.26, 0.4, 0.34, 0.46, 0.42, 0.5]

/** Three steps of one color, from the largest share to the smallest. */
const shades = ({ accent, card }: Theme) => [
  accent,
  mix(accent, card, 0.45),
  mix(accent, card, 0.68),
]

const shares = [
  ['Search', 52],
  ['Links', 31],
  ['Direct', 17],
] as const

const fact = (label: string, value: string, { cardInk, cardQuiet }: Theme) => [
  row(label, 38, 58, 27, cardQuiet),
  title(value, 36, 82, 66, cardInk, {
    font: 'geist',
    weight: 500,
    tracking: -0.055,
  }),
]

/** Graphs with one thing to say. Change the words, then move the marks. */
export const graphParts: Part[] = [
  {
    id: 'area-graph',
    name: 'Area',
    group: 'Graphs',
    build: (theme) => [
      surface(theme, 620, 400),
      ...fact('Readers this month', '8,420', theme),
      curve(rising, 38, 190, 540, 172, theme.accent, {
        strokeWidth: 6,
        area: theme.accent,
      }),
      disc(578, 204, 22, theme.accent, {
        name: 'Today',
        stroke: theme.card,
        strokeWidth: 5,
      }),
    ],
  },
  {
    id: 'donut',
    name: 'Donut',
    group: 'Graphs',
    build: (theme) => {
      const colors = shades(theme)
      return [
        surface(theme, 620, 330),
        ...donut(
          168,
          165,
          190,
          34,
          shares.map(([name, part], i) => ({ name, part, color: colors[i] })),
        ),
        ...shares.flatMap(([name, part], i) => [
          disc(338, 97 + i * 68, 20, colors[i], { name }),
          row(name, 364, 97 + i * 68, 29, theme.cardInk),
          row(`${part}%`, 578, 97 + i * 68, 29, theme.cardInk, {
            align: 'right',
            weight: 600,
          }),
        ]),
      ]
    },
  },
  {
    id: 'ring',
    name: 'Ring',
    group: 'Graphs',
    build: ({ ink, quiet, accent, cardLine }) => [
      arc(150, 150, 264, 0, 1, cardLine, 24, 'Track'),
      arc(150, 150, 264, 0, 0.72, accent, 24),
      title('72%', 150, 96, 82, ink, {
        font: 'geist',
        weight: 500,
        tracking: -0.055,
        align: 'center',
      }),
      row('done', 150, 204, 28, quiet, { align: 'center' }),
    ],
  },
  {
    id: 'gauge',
    name: 'Gauge',
    group: 'Graphs',
    build: ({ ink, quiet, accent, cardLine }) => [
      arc(200, 200, 360, -0.25, 0.25, cardLine, 30, 'Track'),
      arc(200, 200, 360, -0.25, 0.16, accent, 30),
      title('82', 200, 106, 112, ink, {
        font: 'geist',
        weight: 500,
        tracking: -0.055,
        align: 'center',
      }),
      row('out of 100', 200, 236, 27, quiet, { align: 'center' }),
    ],
  },
  {
    id: 'sparkline',
    name: 'Sparkline',
    group: 'Graphs',
    build: ({ ink, quiet, accent }) => [
      title('1,284', 0, 0, 92, ink, {
        font: 'geist',
        weight: 500,
        tracking: -0.06,
      }),
      row('signups', 4, 118, 29, quiet),
      curve(rising, 270, 22, 230, 92, accent, { strokeWidth: 7 }),
      disc(500, 29, 20, accent, { name: 'Today' }),
    ],
  },
  {
    id: 'two-lines',
    name: 'Two lines',
    group: 'Graphs',
    build: (theme) => [
      surface(theme, 640, 380),
      row('This year', 38, 56, 28, theme.cardInk, { weight: 600 }),
      row('and the one before', 166, 56, 28, theme.cardQuiet),
      curve(before, 38, 120, 480, 222, mix(theme.cardInk, theme.card, 0.72), {
        name: 'Before',
        strokeWidth: 5,
      }),
      curve(
        [0.14, 0.3, 0.26, 0.5, 0.6, 0.78, 0.95],
        38,
        120,
        480,
        222,
        theme.accent,
        {
          name: 'Now',
        },
      ),
      row('240', 536, 131, 28, theme.cardInk, { weight: 600 }),
      row('128', 536, 231, 28, theme.cardQuiet),
    ],
  },
  {
    id: 'one-bar',
    name: 'One bar',
    group: 'Graphs',
    build: (theme) => {
      const colors = shades(theme)
      const wide = 640
      let x = 0
      return shares.flatMap(([name, part], i) => {
        const width = (wide * part) / 100 - 6
        const left = x
        x += width + 6
        return [
          box(left, 0, width, 84, colors[i], { radius: 16, name }),
          row(name, left + 4, 116, 27, theme.quiet),
          row(`${part}%`, left + 4, 152, 30, theme.ink, { weight: 600 }),
        ]
      })
    },
  },
  {
    id: 'bars',
    name: 'Bars',
    group: 'Graphs',
    build: ({ accent, quiet, ink }) => {
      const days = [46, 62, 54, 78, 70, 100, 84]
      return days.flatMap((share, i) => {
        const tall = share * 2.4
        const best = share === 100
        return [
          box(i * 76, 240 - tall, 52, tall, accent, {
            radius: 14,
            opacity: best ? 100 : 28,
            name: 'Bar',
          }),
          row('MTWTFSS'[i], i * 76 + 26, 268, 25, best ? ink : quiet, {
            align: 'center',
            weight: best ? 600 : 400,
          }),
        ]
      })
    },
  },
  {
    id: 'pixel-columns',
    name: 'Pixel columns',
    group: 'Graphs',
    build: ({ accent }) =>
      [2, 3, 3, 5, 4, 6, 5, 7, 8].flatMap((count, column) =>
        Array.from({ length: count }, (_, i) =>
          box(column * 44, 308 - i * 44, 36, 36, accent, {
            radius: 6,
            name: 'Square',
            opacity: column === 8 ? 100 : 34,
          }),
        ),
      ),
  },
  {
    id: 'ranges',
    name: 'Ranges',
    group: 'Graphs',
    build: ({ accent, quiet, cardLine }) =>
      (
        [
          ['Mon', 0.18, 0.52],
          ['Tue', 0.26, 0.66],
          ['Wed', 0.4, 0.92],
          ['Thu', 0.3, 0.7],
        ] as const
      ).flatMap(([day, from, to], i) => [
        row(day, 0, 20 + i * 62, 28, quiet),
        box(92, 11 + i * 62, 460, 18, cardLine, { radius: 9, name: 'Track' }),
        box(92 + 460 * from, 11 + i * 62, 460 * (to - from), 18, accent, {
          radius: 9,
          name: day,
        }),
      ]),
  },
]
