import { createDraw, createShape, noEffect } from '../create'
import { frostedGlass } from '../glass'
import type { Layer, TextLayer } from '../types'
import {
  artwork,
  backdrop,
  block,
  caption,
  icon,
  type Template,
  template,
  text,
  wall,
} from './kit'

const plain = (color: string) =>
  backdrop({ kind: 'solid', color, effect: noEffect })

/** A figure: tight, large and the first thing that is read. */
const figure = (
  value: string,
  x: number,
  y: number,
  size: number,
  color: string,
  patch: Partial<TextLayer> = {},
) =>
  text(value, x, y, size, {
    font: 'geist',
    weight: 500,
    tracking: -0.065,
    lineHeight: 1,
    color,
    ...patch,
  })

/** What the figure counts. */
const label = (
  value: string,
  x: number,
  y: number,
  color: string,
  patch: Partial<TextLayer> = {},
) => text(value, x, y, 34, { ...caption, color, ...patch })

const rule = (x: number, y: number, width: number, color: string) =>
  block(x, y, width, 2, color, { name: 'Rule', radius: 0 })

const upright = (x: number, y: number, height: number, color: string) =>
  block(x, y, 2, height, color, { name: 'Rule', radius: 0 })

/** One thin bar for each day, and the few days that went wrong. */
function days(x: number, y: number, tall: number) {
  const wrong = [31, 32]
  return Array.from({ length: 66 }, (_, i) =>
    block(x + i * 16, y, 8, tall, wrong.includes(i) ? '#ff5a3c' : '#12b76a', {
      name: 'Day',
      radius: 4,
    }),
  )
}

/** A hundred dots, filled up to the count. */
const hundred = (
  x: number,
  y: number,
  count: number,
  on: string,
  off: string,
) =>
  Array.from({ length: 100 }, (_, i) =>
    createShape({
      shape: 'ellipse',
      name: 'Dot',
      x: x + (i % 10) * 47,
      y: y + Math.floor(i / 10) * 47,
      width: 32,
      height: 32,
      fill: i < count ? on : off,
    }),
  )

/** Weeks as columns and days as squares. Later weeks are fuller. */
function weeks(x: number, y: number) {
  const shades = ['#1d2433', '#26407e', '#3a66d9', '#86a8ff']
  return Array.from({ length: 24 * 7 }, (_, i) => {
    const week = Math.floor(i / 7)
    const luck = Math.sin(i * 12.9898) * 43758.5453
    const level = (week / 23) * 2.4 + (luck - Math.floor(luck)) * 1.7 - 0.2
    return block(
      x + week * 44,
      y + (i % 7) * 44,
      36,
      36,
      shades[Math.max(0, Math.min(3, Math.floor(level)))],
      { name: 'Day', radius: 9 },
    )
  })
}

/** One line of a list: what it is on the left, how much on the right. */
const entry = (
  y: number,
  what: string,
  value: string,
  ink: string,
  line: string,
): Layer[] => [
  rule(560, y, 568, line),
  text(what, 560, y + 34, 38, { ...caption, color: ink }),
  text(value, 1128, y + 24, 54, {
    font: 'mono',
    weight: 400,
    tracking: -0.05,
    align: 'right',
    color: ink,
  }),
]

/** A share of the whole as a bar with its name on top. */
const share = (
  y: number,
  name: string,
  part: number,
  fill: string,
  ink: string,
): Layer[] => [
  text(name, 72, y, 36, { ...caption, weight: 500, color: ink }),
  text(`${part}%`, 1128, y, 36, {
    ...caption,
    weight: 500,
    align: 'right',
    color: ink,
  }),
  block(72, y + 58, 1056, 14, '#dfe3dc', { name: 'Track', radius: 7 }),
  block(72, y + 58, (1056 * part) / 100, 14, fill, { name: name, radius: 7 }),
]

/** Numbers that speak for themselves. Put in your own. */
export const stats: Template[] = [
  template('uptime', 'Uptime', 'Data', plain('#ffffff'), [
    label('Uptime, last 66 days', 74, 70, '#6b6f7a'),
    figure('99.98%', 60, 138, 268, '#0c0d10'),
    ...days(74, 470, 92),
  ]),
  template('year-two', 'Year two', 'Data', plain('#f3f2ee'), [
    text('Year two, in numbers', 72, 66, 46, {
      weight: 560,
      tracking: -0.045,
      color: '#15161a',
    }),
    ...(
      [
        ['4,210', 'members'],
        ['38', 'countries'],
        ['1.2M', 'words written'],
      ] as const
    ).flatMap(([value, what], i) => [
      upright(72 + i * 364, 300, 258, '#c9c7bf'),
      figure(value, 98 + i * 364, 292, 124, '#15161a'),
      label(what, 102 + i * 364, 516, '#6d6b64'),
    ]),
  ]),
  template('faster', 'Faster', 'Data', plain('#eef1ff'), [
    text('Four times faster', 72, 62, 104, {
      weight: 560,
      tracking: -0.055,
      color: '#0d1550',
    }),
    block(72, 292, 1056, 112, '#d3dafc', { name: 'Before', radius: 26 }),
    text('2.4 s', 108, 320, 50, {
      font: 'geist',
      weight: 500,
      tracking: -0.04,
      color: '#5f6ba8',
    }),
    label('before', 1092, 328, '#5f6ba8', { align: 'right' }),
    block(72, 428, 264, 112, '#2440ff', { name: 'Now', radius: 26 }),
    text('0.6 s', 108, 456, 50, {
      font: 'geist',
      weight: 500,
      tracking: -0.04,
      color: '#ffffff',
    }),
    label('now', 364, 464, '#2440ff'),
  ]),
  template('two-thirds', 'Two thirds', 'Data', plain('#dff3e4'), [
    block(0, 0, 804, 630, '#0f5b3c', { name: 'Share', radius: 0 }),
    figure('67%', 58, 120, 330, '#dff3e4', { tracking: -0.025 }),
    label('answered within the hour', 74, 510, '#a9dbbb'),
  ]),
  template('sixty-four', 'Sixty-four', 'Data', plain('#fff4ea'), [
    figure('64', 60, 54, 300, '#3b1206', { tracking: -0.045 }),
    label('of every 100 readers\nreach the last line', 74, 462, '#8c5a45', {
      size: 38,
      lineHeight: 1.25,
    }),
    ...hundred(680, 104, 64, '#ff5a26', '#ffdcc6'),
  ]),
  template('climb', 'Climb', 'Data', plain('#0b0c0f'), [
    label('Weekly signups', 74, 70, '#8d93a3'),
    figure('+24%', 62, 126, 196, '#f6f7f9'),
    createDraw({
      name: 'Line',
      x: 600,
      y: 462,
      width: 1056,
      height: 200,
      color: '#c8ff4d',
      strokeWidth: 7,
      points: [
        0.96, 0.9, 0.93, 0.8, 0.84, 0.66, 0.7, 0.52, 0.56, 0.34, 0.3, 0.04,
      ].map((y, i) => ({ x: i / 11, y })),
    }),
    createShape({
      shape: 'ellipse',
      name: 'Today',
      x: 1128,
      y: 370,
      width: 32,
      height: 32,
      fill: '#c8ff4d',
    }),
  ]),
  template('four-lines', 'Four lines', 'Data', plain('#faf7f0'), [
    text('The quarter\nin four\nlines', 72, 62, 92, {
      font: 'newsreader',
      weight: 420,
      tracking: -0.045,
      lineHeight: 0.98,
      color: '#1c1a15',
    }),
    ...entry(76, 'Revenue', '48,200', '#1c1a15', '#d8d2c3'),
    ...entry(198, 'Customers', '612', '#1c1a15', '#d8d2c3'),
    ...entry(320, 'Refunds', '4', '#1c1a15', '#d8d2c3'),
    ...entry(442, 'People', '5', '#1c1a15', '#d8d2c3'),
    rule(560, 564, 568, '#d8d2c3'),
  ]),
  template('million', 'Million', 'Data', plain('#f4e9ff'), [
    figure('1,000,000', 600, 158, 286, '#2b0f4a', {
      font: 'instrument',
      weight: 400,
      tracking: -0.035,
      align: 'center',
    }),
    label('downloads, and one thank you', 600, 462, '#77599a', {
      size: 40,
      align: 'center',
    }),
  ]),
  template('steady', 'Steady', 'Data', plain('#0e121b'), [
    figure('1,340', 64, 52, 168, '#ffffff'),
    label('commits in 24 weeks', 480, 158, '#8f9ab5', { size: 40 }),
    ...weeks(76, 268),
  ]),
  template('sunday', 'Sunday', 'Data', plain('#f1edff'), [
    text('Sundays are for\nreading', 72, 62, 82, {
      weight: 560,
      tracking: -0.055,
      lineHeight: 1,
      color: '#1e1147',
    }),
    ...['M', 'T', 'W', 'T', 'F', 'S', 'S'].flatMap((day, i) => {
      const tall = [96, 128, 112, 150, 138, 236, 344][i]
      const last = i === 6
      return [
        block(
          72 + i * 154,
          522 - tall,
          132,
          tall,
          last ? '#5a35f0' : '#d9cffb',
          { name: 'Bar', radius: 22 },
        ),
        text(day, 138 + i * 154, 546, 28, {
          ...caption,
          weight: 500,
          align: 'center',
          color: last ? '#5a35f0' : '#8f82bd',
        }),
      ]
    }),
    figure('1,284', 1062, 200, 42, '#ffffff', {
      align: 'center',
      tracking: -0.04,
    }),
  ]),
  template('most-opened', 'Most opened', 'Data', plain('#f5f6f3'), [
    text('What people opened first', 72, 62, 76, {
      weight: 560,
      tracking: -0.055,
      color: '#14170f',
    }),
    ...share(216, 'Pricing', 46, '#14170f', '#14170f'),
    ...share(346, 'Docs', 31, '#14170f', '#14170f'),
    ...share(476, 'Blog', 12, '#ff5a26', '#14170f'),
  ]),
  template('score', 'Score', 'Data', plain('#ffc933'), [
    figure('9.2', 56, 92, 420, '#1d1500'),
    figure('/10', 634, 122, 120, '#8a6a00', { tracking: -0.05 }),
    label('Spring survey, 312 answers', 74, 530, '#5c4700'),
  ]),
  template(
    'elevation',
    'Elevation',
    'Data',
    {
      ...artwork('contour', '#2f7a55', '#eef4e8', { clear: 'left', seed: 2 }),
    },
    [
      icon('peak', 76, 76, 64, '#133524'),
      figure('1,240 m', 64, 340, 176, '#133524'),
      label('climbed before breakfast', 76, 524, '#4b6b58'),
    ],
  ),
  template('at-a-glance', 'At a glance', 'Data', wall('moon-tide'), [
    block(120, 190, 960, 250, '#ffffff', {
      name: 'Card',
      radius: 60,
      glass: { ...frostedGlass, tint: 12 },
    }),
    ...(
      [
        ['42 ms', 'response'],
        ['3.2M', 'requests'],
        ['0', 'errors'],
      ] as const
    ).flatMap(([value, what], i) => [
      ...(i
        ? [
            block(120 + i * 320, 248, 2, 134, '#ffffff', {
              name: 'Rule',
              radius: 0,
              opacity: 30,
            }),
          ]
        : []),
      figure(value, 280 + i * 320, 242, 84, '#ffffff', { align: 'center' }),
      label(what, 280 + i * 320, 346, '#c9d3f2', { align: 'center', size: 32 }),
    ]),
  ]),
]
