import { createDraw, createShape, noEffect } from '../create'
import { frostedGlass } from '../glass'
import { arc, curve, donut } from '../graphs'
import type { Layer, TextLayer } from '../types'
import {
  backdrop,
  block,
  caption,
  type Template,
  template,
  text,
  wall,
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

const figure = (
  value: string,
  x: number,
  y: number,
  size: number,
  color: string,
  patch: Partial<TextLayer> = {},
) =>
  say(value, x, y, size, color, {
    font: 'geist',
    weight: 500,
    tracking: -0.06,
    lineHeight: 1,
    ...patch,
  })

const small = (
  value: string,
  x: number,
  y: number,
  color: string,
  patch: Partial<TextLayer> = {},
) => text(value, x, y, 32, { ...caption, color, ...patch })

/** A point on a line, with a rim in the color of the paper. */
const point = (
  x: number,
  y: number,
  size: number,
  fill: string,
  paper: string,
) =>
  createShape({
    shape: 'ellipse',
    name: 'Point',
    x,
    y,
    width: size,
    height: size,
    fill,
    stroke: paper,
    strokeWidth: size * 0.2,
  })

const day = [
  { name: 'Sleep', part: 8, color: '#2440ff' },
  { name: 'Work', part: 7, color: '#ff7a1a' },
  { name: 'People', part: 5, color: '#0fa37f' },
  { name: 'Nothing', part: 4, color: '#b04ae8' },
]

const metrics = [
  ['Visits', '48.2k', [0.2, 0.3, 0.26, 0.5, 0.46, 0.7, 0.9]],
  ['Signups', '1,204', [0.3, 0.24, 0.4, 0.36, 0.6, 0.58, 0.82]],
  ['Churn', '1.8%', [0.86, 0.7, 0.74, 0.5, 0.42, 0.3, 0.16]],
] as const

/** The coldest and the warmest of each month, from 0 to 1. */
const months = [
  [0.06, 0.3],
  [0.08, 0.34],
  [0.18, 0.46],
  [0.3, 0.6],
  [0.44, 0.74],
  [0.56, 0.88],
  [0.64, 0.98],
  [0.62, 0.96],
  [0.5, 0.82],
  [0.36, 0.64],
  [0.2, 0.44],
  [0.1, 0.34],
]

const slopes = [
  ['Search', 0.3, 0.92, '41%'],
  ['Social', 0.72, 0.5, '22%'],
  ['Email', 0.48, 0.24, '9%'],
] as const

/** One graph, one thing to say. Every mark is a layer you can move. */
export const graphs: Template[] = [
  template('readership', 'Readership', 'Data', plain('#ffffff'), [
    small('Readers, by month', 74, 66, '#6b6f7a'),
    figure('128,400', 66, 116, 148, '#0c0d10'),
    curve(
      [0.08, 0.14, 0.12, 0.24, 0.3, 0.27, 0.44, 0.5, 0.48, 0.7, 0.78, 0.96],
      0,
      300,
      1128,
      330,
      '#2440ff',
      { strokeWidth: 7, area: '#2440ff' },
    ),
    point(1128, 313, 38, '#2440ff', '#ffffff'),
  ]),
  template('a-day', 'A day', 'Data', plain('#fbfaf7'), [
    say('Where a\nday goes', 72, 66, 112, '#17160f'),
    ...day.flatMap(({ name, part, color }, i) => [
      block(76, 400 + i * 44, 20, 20, color, { name, radius: 10 }),
      small(name, 114, 388 + i * 44, '#17160f'),
      small(`${part} h`, 330, 388 + i * 44, '#85827a', { align: 'right' }),
    ]),
    ...donut(840, 315, 372, 64, day),
    figure('24', 840, 250, 104, '#17160f', { align: 'center' }),
    small('hours', 840, 352, '#85827a', { align: 'center' }),
  ]),
  template('eighty-two', 'Eighty-two', 'Data', plain('#0c0d11'), [
    arc(600, 432, 640, -0.25, 0.25, '#1f222b', 44, 'Track'),
    arc(600, 432, 640, -0.25, 0.16, '#b8ff5c', 44),
    figure('82', 600, 210, 224, '#ffffff', { align: 'center' }),
    small('Page speed, on a slow phone', 600, 494, '#8b90a0', {
      align: 'center',
    }),
  ]),
  template('this-year', 'This year', 'Data', plain('#ffffff'), [
    say('Ahead of last year\nsince May', 72, 62, 84, '#101116'),
    curve(
      [0.42, 0.38, 0.46, 0.44, 0.5, 0.48, 0.54, 0.52, 0.58],
      74,
      290,
      874,
      270,
      '#c9ccd6',
      { name: 'Last year', strokeWidth: 6 },
    ),
    curve(
      [0.16, 0.24, 0.3, 0.38, 0.54, 0.62, 0.76, 0.82, 0.96],
      74,
      290,
      874,
      270,
      '#ff5a26',
      { name: 'This year', strokeWidth: 8 },
    ),
    point(948, 301, 34, '#ff5a26', '#ffffff'),
    small('This year', 980, 280, '#101116', { weight: 500 }),
    small('Last year', 980, 383, '#868a96'),
  ]),
  template('block-by-block', 'Block by block', 'Data', plain('#f3f5ff'), [
    say('Block\nby block', 72, 62, 124, '#0e1550'),
    small('Customers, each quarter', 78, 530, '#6470b0'),
    ...[1, 2, 2, 3, 4, 4, 6, 8].flatMap((count, column) =>
      Array.from({ length: count }, (_, i) =>
        block(564 + column * 71, 502 - i * 62, 63, 54, '#2440ff', {
          name: 'Block',
          radius: 10,
          opacity: column === 7 ? 100 : 26,
        }),
      ),
    ),
  ]),
  template('three-trends', 'Three trends', 'Data', plain('#ffffff'), [
    ...metrics.flatMap(([name, value, trend], i): Layer[] => {
      const y = i * 210
      return [
        ...(i
          ? [block(72, y, 1056, 2, '#eceef2', { name: 'Rule', radius: 0 })]
          : []),
        small(name, 74, y + 84, '#6b6f7a', { size: 36 }),
        curve([...trend], 380, y + 56, 420, 98, '#101116', {
          name,
          strokeWidth: 5,
        }),
        point(800, y + 154 - 98 * trend[6], 24, '#2440ff', '#ffffff'),
        figure(value, 1128, y + 56, 96, '#101116', { align: 'right' }),
      ]
    }),
  ]),
  template('one-bar', 'One bar', 'Data', plain('#faf7f2'), [
    say('Half of it is waiting', 72, 62, 104, '#1d1712'),
    ...(
      [
        ['Waiting', 50, '#1d1712'],
        ['Building', 32, '#e8633a'],
        ['Talking', 18, '#f0c9a8'],
      ] as const
    ).flatMap(([name, part, color], i) => {
      const x = 72 + [0, 50, 82][i] * 10.56
      return [
        block(x, 284, part * 10.56 - (i === 2 ? 0 : 8), 156, color, {
          name,
          radius: 22,
        }),
        small(name, x + 4, 466, '#7f756a'),
        figure(`${part}%`, x + 2, 512, 56, '#1d1712', { tracking: -0.045 }),
      ]
    }),
  ]),
  template('tallest', 'Tallest', 'Data', plain('#12251d'), [
    text('The week\nthe sun came back', 72, 58, 92, {
      font: 'instrument',
      weight: 400,
      tracking: -0.025,
      lineHeight: 1,
      color: '#f0f5e6',
    }),
    ...[90, 130, 110, 160, 150, 210, 190, 260, 430, 300, 240].flatMap(
      (tall, i) => {
        const best = i === 8
        const color = best ? '#ffd64a' : '#47685a'
        return [
          block(118 + i * 96, 566 - tall, 4, tall, color, {
            name: 'Stem',
            radius: 2,
          }),
          createShape({
            shape: 'ellipse',
            name: 'Head',
            x: 120 + i * 96,
            y: 566 - tall,
            width: best ? 56 : 24,
            height: best ? 56 : 24,
            fill: color,
          }),
        ]
      },
    ),
  ]),
  template('mild-year', 'Mild year', 'Data', plain('#ffffff'), [
    say('A mild year', 72, 62, 104, '#111318'),
    small('Coldest and warmest, by month', 77, 184, '#7b7f8a'),
    ...months.flatMap(([low, high], i) => {
      const warm = i > 4 && i < 8
      return [
        block(
          76 + i * 89.5,
          540 - high * 270,
          64,
          (high - low) * 270,
          warm ? '#ff6a3d' : '#a9c4ff',
          { name: 'Month', radius: 32 },
        ),
        small('JFMAMJJASOND'[i], 108 + i * 89.5, 554, '#7b7f8a', {
          size: 28,
          align: 'center',
        }),
      ]
    }),
  ]),
  template('trading-places', 'Trading places', 'Data', plain('#f7f7f5'), [
    say('Trading\nplaces', 72, 62, 112, '#15151a'),
    small('Where visits come from', 77, 530, '#83837d'),
    ...slopes.flatMap(([name, from, to, share], i): Layer[] => {
      const y = (value: number) => 540 - value * 440
      const color = i ? '#b9b9b4' : '#2440ff'
      const ink = i ? '#83837d' : '#15151a'
      const [start, end] = [y(from), y(to)]
      const top = Math.min(start, end)
      const height = Math.abs(end - start)
      return [
        createDraw({
          name,
          x: 755,
          y: top + height / 2,
          width: 370,
          height,
          color,
          strokeWidth: i ? 5 : 8,
          points: [
            { x: 0, y: (start - top) / height },
            { x: 1, y: (end - top) / height },
          ],
        }),
        point(570, start, i ? 26 : 32, color, '#f7f7f5'),
        point(940, end, i ? 26 : 32, color, '#f7f7f5'),
        small(`${name} ${share}`, 968, end - 21, ink, {
          weight: i ? 400 : 500,
        }),
      ]
    }),
  ]),
  template('glass-graph', 'Glass graph', 'Data', wall('polar-stage'), [
    block(150, 105, 900, 420, '#ffffff', {
      name: 'Card',
      radius: 56,
      glass: { ...frostedGlass, tint: 10 },
    }),
    small('Requests a second', 204, 152, '#ffffff', { opacity: 80 }),
    figure('3,204', 198, 196, 108, '#ffffff'),
    curve(
      [0.2, 0.34, 0.28, 0.5, 0.44, 0.66, 0.6, 0.9],
      204,
      324,
      792,
      150,
      '#ffffff',
      { strokeWidth: 6, area: '#ffffff' },
    ),
    point(996, 339, 30, '#ffffff', '#9fe6e6'),
  ]),
]
