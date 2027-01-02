import {
  createImage,
  createScribble,
  createShape,
  noEffect,
  sceneBackdrop,
} from '../create'
import { type GalleryId, gallery, galleryPath } from '../gallery'
import type { ShapeLayer } from '../types'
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

/** A block with sharp corners. */
const slab = (
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  patch: Partial<ShapeLayer> = {},
) => block(x, y, width, height, fill, { radius: 0, ...patch })

const disc = (
  x: number,
  y: number,
  size: number,
  fill: string,
  patch: Partial<ShapeLayer> = {},
) =>
  createShape({
    shape: 'ellipse',
    name: 'Circle',
    x,
    y,
    width: size,
    height: size,
    fill,
    ...patch,
  })

/** A straight stroke between two points. */
const stroke = (
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  color: string,
  weight: number,
) =>
  createShape({
    shape: 'line',
    name: 'Line',
    x: (fromX + toX) / 2,
    y: (fromY + toY) / 2,
    width: Math.hypot(toX - fromX, toY - fromY),
    height: weight,
    strokeWidth: weight,
    stroke: color,
    rotation: (Math.atan2(toY - fromY, toX - fromX) * 180) / Math.PI,
  })

const photo = (
  id: GalleryId,
  x: number,
  y: number,
  width: number,
  height: number,
) =>
  createImage({
    name: gallery[id],
    asset: galleryPath(id),
    ratio: 1672 / 941,
    x: x + width / 2,
    y: y + height / 2,
    width,
    height,
    radius: 0,
    shadow: 0,
  })

const times = <T>(count: number, make: (index: number) => T) =>
  Array.from({ length: count }, (_, index) => make(index))

const launch: Template[] = [
  template('queue', 'Queue', 'Launch', plain('#f4d8dc'), [
    text('Skip the line', 64, 52, 118, {
      weight: 540,
      tracking: -0.058,
      color: '#2a0f16',
    }),
    text('Tables booked without a phone call', 69, 196, 32, {
      ...caption,
      color: '#7a4a55',
    }),
    ...times(9, (i) =>
      disc(
        118 + i * 120,
        i === 6 ? 374 : 500,
        92,
        i === 6 ? '#e5302a' : '#2a0f16',
      ),
    ),
  ]),
  template('offgrid', 'Off grid', 'Launch', plain('#16302b'), [
    ...times(4, (i) =>
      slab(716 + i * 108, 420 - i * 106, 84, 146 + i * 106, '', {
        name: 'Bar',
        radius: 14,
        stroke: '#9fd9bd',
        strokeWidth: 5,
      }),
    ),
    text('Works where\nthe signal\ndoes not', 64, 54, 98, {
      weight: 520,
      tracking: -0.055,
      lineHeight: 0.98,
      color: '#e9f5ee',
    }),
    text('Maps that load without a network', 68, 534, 30, {
      ...caption,
      color: '#9fd9bd',
    }),
  ]),
  template(
    'daily',
    'Daily',
    'Launch',
    backdrop({
      kind: 'solid',
      color: '#fafafa',
      effect: noEffect,
      pattern: 'dots',
      patternColor: '#0b0b0d',
      patternOpacity: 48,
      patternSize: 60,
    }),
    [
      slab(0, 0, 1200, 210, '#fafafa', { name: 'Clearing' }),
      text('One thing a day', 64, 52, 118, { weight: 540, tracking: -0.058 }),
      disc(870, 390, 76, '#ff4d2e'),
    ],
  ),
  template('receipt', 'Receipt', 'Launch', plain('#e6e2f3'), [
    text('No small\nprint', 64, 54, 132, {
      weight: 540,
      tracking: -0.058,
      lineHeight: 0.94,
      color: '#1c1830',
    }),
    text('One price, everything in it', 70, 534, 30, {
      ...caption,
      color: '#625a86',
    }),
    slab(720, 84, 372, 620, '#ffffff', { name: 'Receipt', shadow: 26 }),
    slab(764, 132, 150, 12, '#1c1830', { name: 'Line' }),
    ...times(4, (i) =>
      slab(764, 196 + i * 54, 284, 2, '#d9d5e8', { name: 'Line' }),
    ),
    text('0.00', 1048, 428, 104, {
      weight: 520,
      align: 'right',
      tracking: -0.055,
      color: '#5b3df5',
    }),
  ]),
]

const writing: Template[] = [
  template('letter', 'Letter', 'Writing', plain('#c8d5e6'), [
    block(318, 92, 564, 378, '#ffffff', {
      name: 'Envelope',
      radius: 8,
      shadow: 24,
    }),
    stroke(322, 97, 600, 300, '#c8d5e6', 4),
    stroke(878, 97, 600, 300, '#c8d5e6', 4),
    disc(600, 300, 74, '#d5402c', { name: 'Seal' }),
    text('The Sunday letter', 600, 516, 50, {
      font: 'newsreader',
      weight: 440,
      align: 'center',
      tracking: -0.03,
      color: '#1a2433',
    }),
  ]),
  template('marker', 'Marker', 'Writing', plain('#ffffff'), [
    slab(58, 300, 668, 122, '#ffe14d', { name: 'Marker' }),
    text('Most advice is\na diary entry', 66, 158, 136, {
      font: 'newsreader',
      weight: 400,
      tracking: -0.045,
      lineHeight: 0.98,
      color: '#15151a',
    }),
    text('An essay by Ines Park', 70, 534, 30, {
      ...caption,
      color: '#70707a',
    }),
  ]),
  template('interview', 'Interview', 'Writing', plain('#2b1230'), [
    text('“', 690, -40, 1150, {
      font: 'gloock',
      weight: 400,
      tracking: 0,
      lineHeight: 1,
      color: '#ff8fb8',
    }),
    text('I stopped\ncounting\nthe drafts', 64, 54, 112, {
      font: 'gloock',
      weight: 400,
      tracking: -0.025,
      lineHeight: 1,
      color: '#fdeaf1',
    }),
    text('A conversation with Samir Oyelaran', 68, 534, 30, {
      ...caption,
      color: '#cfa3bd',
    }),
  ]),
  template('issue', 'Issue', 'Writing', plain('#b9d6c6'), [
    text('12', 1146, 60, 620, {
      font: 'gloock',
      weight: 400,
      align: 'right',
      tracking: -0.05,
      lineHeight: 1,
      color: '#123a2c',
    }),
    text('Slow\nAtlas', 64, 50, 92, {
      font: 'gloock',
      weight: 400,
      tracking: -0.02,
      lineHeight: 1,
      color: '#123a2c',
    }),
    text('The issue about rivers', 68, 534, 30, {
      ...caption,
      color: '#2d5c49',
    }),
  ]),
  template('sleeper', 'Sleeper', 'Writing', plain('#172242'), [
    text('Night train\nto Trieste', 64, 50, 112, {
      font: 'newsreader',
      weight: 400,
      tracking: -0.045,
      lineHeight: 0.96,
      color: '#f5ecd9',
    }),
    slab(-60, 356, 1180, 190, '#d9472f', { name: 'Carriage', radius: 34 }),
    ...times(6, (i) =>
      block(64 + i * 166, 394, 118, 74, i === 3 ? '#172242' : '#ffd98a', {
        name: 'Window',
        radius: 12,
      }),
    ),
    slab(0, 566, 1200, 5, '#f5ecd9', { name: 'Rail' }),
  ]),
]

const portfolio: Template[] = [
  template('blinds', 'Blinds', 'Portfolio', plain('#14151a'), [
    ...times(7, (i) =>
      slab(0, 306 + i * 48, 1200, 46 - i * 6, '#ebe5d8', { name: 'Blind' }),
    ),
    text('Slow mornings', 64, 50, 118, {
      weight: 500,
      tracking: -0.058,
      color: '#ebe5d8',
    }),
    text('A hotel with nine rooms', 69, 196, 32, {
      ...caption,
      color: '#a09c92',
    }),
  ]),
  template('contact', 'Contact sheet', 'Portfolio', plain('#0c0c0d'), [
    ...(
      [
        'silver-inlet',
        'afterglow',
        'lotus-hour',
        'snow-signal',
        'sea-glass',
      ] as const
    ).map((id, i) => photo(id, 64 + i * 254, 210, 238, 318)),
    createScribble({
      scribble: 'circle',
      name: 'Pick',
      x: 437,
      y: 369,
      width: 300,
      height: 380,
      strokeWidth: 9,
      color: '#ff3b2f',
    }),
    text('Noor Haddad', 64, 54, 76, {
      weight: 520,
      tracking: -0.05,
      color: '#ffffff',
    }),
    text('Photographs, 2019 to 2026', 1136, 82, 30, {
      ...caption,
      align: 'right',
      color: '#9a9aa0',
    }),
  ]),
  template('chair', 'Chair', 'Portfolio', plain('#d4d8ca'), [
    slab(760, 92, 34, 480, '#1d1f1a', { name: 'Back leg' }),
    slab(1030, 262, 34, 310, '#1d1f1a', { name: 'Front leg' }),
    slab(794, 262, 236, 20, '#1d1f1a', { name: 'Arm' }),
    slab(794, 92, 30, 330, '#d8432a', { name: 'Back' }),
    slab(794, 392, 236, 30, '#d8432a', { name: 'Seat' }),
    slab(640, 572, 560, 6, '#1d1f1a', { name: 'Floor' }),
    text('Tove Lind', 64, 50, 118, {
      weight: 520,
      tracking: -0.058,
      color: '#1d1f1a',
    }),
    text('Chairs, and other places to wait', 69, 196, 32, {
      ...caption,
      color: '#5c6153',
    }),
  ]),
  template('initials', 'Initials', 'Portfolio', plain('#f3c9d8'), [
    text('M', 604, 84, 560, {
      font: 'outfit',
      weight: 300,
      align: 'right',
      tracking: 0,
      lineHeight: 1,
      color: '#5a0f2e',
    }),
    text('W', 604, 84, 560, {
      font: 'outfit',
      weight: 300,
      tracking: 0,
      lineHeight: 1,
      color: '#e0352b',
    }),
    text('Mara Winter', 64, 50, 40, {
      ...caption,
      weight: 500,
      color: '#5a0f2e',
    }),
    text('Identity design', 1136, 50, 40, {
      ...caption,
      align: 'right',
      color: '#5a0f2e',
    }),
  ]),
]

const mono = {
  font: 'mono',
  weight: 400,
  tracking: -0.05,
  lineHeight: 1,
} as const

const docs: Template[] = [
  template('braces', 'Braces', 'Docs', plain('#f7e463'), [
    text('{', 44, 20, 540, {
      font: 'geist',
      weight: 200,
      tracking: 0,
      lineHeight: 1,
      color: '#1c1a07',
    }),
    text('}', 1156, 20, 540, {
      font: 'geist',
      weight: 200,
      tracking: 0,
      lineHeight: 1,
      align: 'right',
      color: '#1c1a07',
    }),
    text('Getting started', 600, 228, 92, {
      weight: 540,
      align: 'center',
      tracking: -0.055,
      color: '#1c1a07',
    }),
    text('Your first request in five minutes', 600, 346, 32, {
      ...caption,
      align: 'center',
      color: '#5d560f',
    }),
  ]),
  template('route', 'Route', 'Docs', plain('#0d0e12'), [
    text('GET', 64, 262, 104, { ...mono, color: '#6f7480' }),
    text('/links', 293, 262, 104, { ...mono, color: '#f4f5f7' }),
    text('/:id', 636, 262, 104, { ...mono, color: '#c6f24e' }),
    slab(638, 384, 222, 5, '#c6f24e', { name: 'Underline' }),
    text('API reference', 68, 54, 32, { ...caption, color: '#a4a8b3' }),
    text('The id of a link, from its address', 638, 412, 30, {
      ...caption,
      color: '#a4a8b3',
    }),
  ]),
  template('minor', 'Minor release', 'Docs', plain('#f4f5f8'), [
    ...(
      [
        ['2', 262, '#d3d7e0'],
        ['.', 432, '#d3d7e0'],
        ['4', 600, '#ff5a2b'],
        ['.', 768, '#d3d7e0'],
        ['0', 938, '#d3d7e0'],
      ] as const
    ).map(([value, x, color]) =>
      text(value, x, 84, 430, {
        weight: 540,
        align: 'center',
        tracking: 0,
        lineHeight: 1,
        color,
      }),
    ),
    text('New features, nothing broken', 600, 540, 32, {
      ...caption,
      align: 'center',
      color: '#4b4f5c',
    }),
  ]),
  template('shortcut', 'Shortcut', 'Docs', plain('#d6e2dc'), [
    block(742, 152, 340, 340, '#16211c', { name: 'Side', radius: 54 }),
    block(742, 118, 340, 340, '#ffffff', {
      name: 'Key',
      radius: 54,
      stroke: '#16211c',
      strokeWidth: 7,
    }),
    text('/', 912, 168, 220, {
      weight: 480,
      align: 'center',
      tracking: 0,
      lineHeight: 1,
      color: '#16211c',
    }),
    text('One key\nfinds it all', 64, 52, 112, {
      weight: 540,
      tracking: -0.058,
      lineHeight: 0.98,
      color: '#16211c',
    }),
    text('Keyboard shortcuts', 69, 534, 32, { ...caption, color: '#4c6257' }),
  ]),
]

const inter = { font: 'inter', weight: 600, tracking: -0.052 } as const
const originals: Template[] = [
  template(
    'mesa',
    'Mesa',
    'Originals',
    sceneBackdrop('dunes', '#b5361c', '#f6e3d3', {
      seed: 7,
      density: 50,
      clear: 'top',
    }),
    [
      icon('peak', 76, 64, 64, '#3b0f07'),
      text('Mesa', 160, 52, 84, { ...inter, color: '#3b0f07' }),
      text('Trail maps for long weekends', 80, 158, 32, {
        ...caption,
        font: 'inter',
        color: '#7d3a29',
      }),
    ],
  ),
  template(
    'paper-moon',
    'Paper moon',
    'Originals',
    sceneBackdrop('orb', '#e8e4da', '#15171c', {
      seed: 5,
      zoom: 130,
      density: 48,
      clear: 'left',
      effect: { cell: 5 },
    }),
    [
      icon('bloom', 76, 420, 64, '#f4f1ea'),
      text('Paper moon', 76, 486, 76, { ...inter, color: '#f4f1ea' }),
    ],
  ),
  template(
    'marble',
    'Marble',
    'Originals',
    backdrop({ kind: 'wallpaper', wallpaper: 'pearl-pressure' }),
    [
      icon('ring', 674, 116, 62, '#30241e'),
      text('Marble', 754, 73, 138, {
        font: 'instrument',
        weight: 400,
        tracking: -0.04,
        color: '#30241e',
      }),
      text('Stone, cut to order', 758, 227, 35, {
        ...caption,
        color: '#503e34',
      }),
    ],
  ),
]

/** One idea each, drawn with type and a few flat shapes. */
export const ideas: Template[] = [
  ...launch,
  ...writing,
  ...portfolio,
  ...docs,
  ...originals,
]
