import { createShape } from '../create'
import type { GalleryId } from '../gallery'
import { clearGlass, frostedGlass } from '../glass'
import type { Glass, MarkId, Point, ShapeLayer } from '../types'
import {
  backdrop,
  block,
  caption,
  icon,
  type Template,
  template,
  text,
} from './kit'

const clear = (patch: Partial<Glass> = {}): Glass => ({
  ...clearGlass,
  ...patch,
})
const wall = (wallpaper: GalleryId) =>
  backdrop({ kind: 'wallpaper', wallpaper })

/** A calm ground with a few soft lights, each a color and a place. */
const lights = (ground: string, ...spots: [string, number, number][]) =>
  backdrop({
    kind: 'gradient',
    grain: 0,
    gradient: {
      type: 'mesh',
      angle: 0,
      stops: [ground, ground, ...spots.map(([color]) => color), ground],
      points: [
        { x: 0.86, y: 0.2 },
        { x: 0.8, y: 0.86 },
        ...spots.map(([, x, y]): Point => ({ x, y })),
        { x: 0.02, y: 0.02 },
      ],
      tune: { sharpness: 16 },
    },
  })

/** An app icon: a glass tile with a mark in it. */
function tile(
  mark: MarkId,
  x: number,
  y: number,
  size: number,
  ink: string,
  glass: Glass,
  patch: Partial<ShapeLayer> = {},
) {
  const inner = size * 0.46
  return [
    block(x, y, size, size, '#ffffff', {
      name: 'Tile',
      radius: size * 0.29,
      glass,
      ...patch,
    }),
    icon(mark, x + (size - inner) / 2, y + (size - inner) / 2, inner, ink),
  ]
}

const pearl = clear({ edge: 62, bend: 100, frost: 24, tint: 62 })
const smoke = clear({ edge: 50, bend: 90, frost: 18, tint: 10 })
const name = { weight: 560, tracking: -0.055 } as const

/** A tile, a name and one line about it. */
const tiles: Template[] = [
  template(
    'pearl',
    'Pearl',
    'Launch',
    lights(
      '#fcfcfd',
      ['#f3cdf2', 0.36, 0.36],
      ['#c9ecf4', 0.24, 0.72],
      ['#fde6cf', 0.06, 0.5],
    ),
    [
      ...tile('spark', 108, 104, 204, '#1b1b20', pearl),
      text('Keyframe', 104, 366, 104, { ...name, color: '#101014' }),
      text('Small motions for busy interfaces', 108, 490, 38, {
        ...caption,
        color: '#6d6d78',
      }),
    ],
  ),
  template('onyx', 'Onyx', 'Docs', wall('blue-steel'), [
    ...tile('terminal', 80, 68, 136, '#ffffff', smoke),
    text('Halfstep', 76, 244, 98, { ...name, color: '#ffffff' }),
    text('A command line that explains itself', 80, 360, 30, {
      ...caption,
      color: '#cedaff',
    }),
  ]),
  template(
    'dew',
    'Dew',
    'Portfolio',
    lights(
      '#eef5ee',
      ['#bfe6cf', 0.5, 0.3],
      ['#f6efb9', 0.66, 0.5],
      ['#bfe0ee', 0.34, 0.5],
    ),
    [
      ...tile('bloom', 498, 92, 204, '#14452f', pearl),
      text('Greenhouse', 600, 346, 116, {
        ...name,
        align: 'center',
        color: '#0f2f21',
      }),
      text('A studio for apps that take their time', 600, 490, 36, {
        ...caption,
        align: 'center',
        color: '#4f6d5d',
      }),
    ],
  ),
  template(
    'keyring',
    'Keyring',
    'Docs',
    lights(
      '#f6f5fb',
      ['#cfd3ff', 0.5, 0.3],
      ['#ffd6e4', 0.76, 0.36],
      ['#cdeef2', 0.24, 0.36],
    ),
    [
      ...tile('github', 262, 116, 196, '#17171c', pearl),
      ...tile('user', 502, 116, 196, '#17171c', pearl),
      ...tile('globe', 742, 116, 196, '#17171c', pearl),
      text('Sign in your way', 600, 366, 104, {
        ...name,
        align: 'center',
        color: '#121217',
      }),
      text('Accounts, passkeys and single sign-on', 600, 494, 36, {
        ...caption,
        align: 'center',
        color: '#6a6a78',
      }),
    ],
  ),
]

const photos: Template[] = [
  template('shoreline', 'Shoreline', 'Glass', wall('sea-glass'), [
    block(250, 251, 700, 128, '#ffffff', {
      name: 'Search',
      radius: 64,
      glass: clear({ tint: 46, frost: 34 }),
    }),
    icon('search', 300, 291, 48, '#0b2b33'),
    text('Where to next?', 372, 288, 50, {
      font: 'geist',
      weight: 500,
      tracking: -0.03,
      color: '#0b2b33',
    }),
  ]),
  template('glasswork', 'Glasswork', 'Glass', wall('apricot-surf'), [
    {
      ...icon('ogimg', 430, 90, 340, '#ffffff'),
      glass: clear({ edge: 70, bend: 90, frost: 4, tint: 18 }),
    },
    text('Glasswork', 600, 472, 84, {
      ...name,
      align: 'center',
      color: '#ffffff',
    }),
  ]),
  template('low-tide', 'Low tide', 'Glass', wall('moon-tide'), [
    block(64, 356, 620, 210, '#ffffff', {
      name: 'Card',
      radius: 48,
      glass: { ...frostedGlass, tint: 12 },
    }),
    createShape({
      shape: 'ellipse',
      name: 'Button',
      x: 156,
      y: 440,
      width: 104,
      height: 104,
      fill: '#ffffff',
    }),
    icon('play', 138, 420, 40, '#0a1030'),
    text('Low tide', 236, 388, 46, { ...name, color: '#ffffff' }),
    text('Forty minutes of night sea', 237, 447, 30, {
      ...caption,
      color: '#c6cdec',
    }),
    block(104, 522, 540, 8, '#ffffff', {
      name: 'Track',
      radius: 4,
      opacity: 28,
    }),
    block(104, 522, 196, 8, '#ffffff', { name: 'Played', radius: 4 }),
  ]),
  template('closer', 'Closer', 'Glass', wall('lotus-hour'), [
    createShape({
      shape: 'ellipse',
      name: 'Lens',
      x: 800,
      y: 384,
      width: 430,
      height: 430,
      fill: '#ffffff',
      glass: { edge: 78, bend: 96, frost: 0, tint: 0 },
    }),
    text('Look\ncloser', 64, 50, 150, {
      ...name,
      lineHeight: 0.94,
      color: '#ffffff',
    }),
  ]),
  template('hundred', 'Hundred', 'Glass', wall('poppy-drift'), [
    text('100', 600, 60, 520, {
      font: 'host',
      weight: 700,
      align: 'center',
      tracking: -0.06,
      lineHeight: 1,
      color: '#ffffff',
      glass: { edge: 60, bend: 92, frost: 6, tint: 20 },
    }),
  ]),
  template('meadow', 'Meadow', 'Glass', wall('buttercup-air'), [
    ...tile('layers', 502, 116, 196, '#ffffff', clear({ tint: 14 })),
    text('Meadow', 600, 350, 128, {
      ...name,
      align: 'center',
      color: '#ffffff',
    }),
  ]),
  template('soft-launch', 'Soft launch', 'Glass', wall('plum-haze'), [
    block(64, 64, 300, 84, '#ffffff', {
      name: 'Pill',
      radius: 42,
      glass: clear({ tint: 18 }),
    }),
    icon('spark', 92, 90, 32, '#ffffff'),
    text('Out today', 142, 87, 34, {
      ...caption,
      weight: 500,
      color: '#ffffff',
    }),
    text('A softer way\nto start', 64, 328, 128, {
      ...name,
      lineHeight: 0.96,
      color: '#2a0613',
    }),
  ]),
  template('forecast', 'Forecast', 'Glass', wall('snow-signal'), [
    text('−4°', 64, 20, 470, {
      font: 'host',
      weight: 600,
      tracking: -0.07,
      lineHeight: 1,
      color: '#ffffff',
      glass: clear({ edge: 62, bend: 92, frost: 10, tint: 26 }),
    }),
    text('Snow above the treeline', 72, 528, 38, {
      ...caption,
      color: '#ffffff',
    }),
  ]),
  template('boarding', 'Boarding', 'Glass', wall('summer-rush'), [
    block(120, 150, 960, 330, '#ffffff', {
      name: 'Ticket',
      radius: 56,
      glass: { ...frostedGlass, tint: 40 },
    }),
    text('LIS', 176, 212, 150, { ...name, color: '#0d1b2e' }),
    text('NRT', 1024, 212, 150, { ...name, align: 'right', color: '#0d1b2e' }),
    { ...icon('arrow', 564, 258, 72, '#0d1b2e'), rotation: 45 },
    text('Lisbon', 182, 388, 34, { ...caption, color: '#3b4a5f' }),
    text('Tokyo', 1018, 388, 34, {
      ...caption,
      align: 'right',
      color: '#3b4a5f',
    }),
  ]),
  template('solar', 'Solar', 'Glass', wall('solar-bend'), [
    text('solar', 600, 90, 400, {
      font: 'outfit',
      weight: 700,
      align: 'center',
      tracking: -0.05,
      lineHeight: 1,
      color: '#ffffff',
      glass: clear({ edge: 84, bend: 96, frost: 6, tint: 22 }),
    }),
  ]),
  template('ampersand', 'Ampersand', 'Glass', wall('peach-veil'), [
    text('&', 860, -40, 640, {
      font: 'playfair',
      weight: 700,
      align: 'center',
      tracking: 0,
      lineHeight: 1,
      color: '#ffffff',
      glass: clear({ edge: 70, bend: 94, frost: 4, tint: 16 }),
    }),
    text('Field\nand Form', 64, 54, 120, {
      ...name,
      lineHeight: 0.96,
      color: '#3a1420',
    }),
    text('A design studio for two', 69, 534, 34, {
      ...caption,
      color: '#7c4a55',
    }),
  ]),
]

/** The two kinds take turns, so the first rows show both. */
export const glass: Template[] = photos.flatMap((photo, index) =>
  tiles[index] ? [tiles[index], photo] : [photo],
)
