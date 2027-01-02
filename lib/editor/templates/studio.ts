import { createShape, noEffect, sceneBackdrop } from '../create'
import { studio as gradients } from '../studio'
import { dressed } from '../wallpapers'
import {
  backdrop,
  block,
  caption,
  icon,
  picture,
  type Template,
  template,
  text,
} from './kit'

const plain = (color: string) =>
  backdrop({ kind: 'solid', color, effect: noEffect })

/** One word, set from both sides of the line that splits it. */
const even = { weight: 500, tracking: -0.06, lineHeight: 1 }

/** Books side by side on a shelf, and a last one that leans on the others. */
function books(left: number, shelf: number) {
  const standing = [
    [54, 334, '#1f3350'],
    [38, 292, '#c9452f'],
    [72, 352, '#faf8f3'],
    [44, 304, '#8fa08a'],
    [60, 340, '#16181d'],
    [36, 282, '#e0a83e'],
  ] as const
  let x = left
  const row = standing.map(([width, height, color]) => {
    const book = block(x, shelf - height, width, height, color, {
      name: 'Book',
      radius: 4,
    })
    x += width + 3
    return book
  })
  const [width, height, tilt] = [42, 290, 11]
  const sin = Math.sin((tilt * Math.PI) / 180)
  const cos = Math.cos((tilt * Math.PI) / 180)
  const leaning = createShape({
    name: 'Book',
    x: x + (height * sin + width * cos) / 2,
    y: shelf - (height * cos + width * sin) / 2,
    width,
    height,
    radius: 4,
    rotation: -tilt,
    fill: '#b3c0d6',
  })
  return [...row, leaning]
}

/** The set drawn for the layered editor. */
export const studio: Template[] = [
  template(
    'cirrus',
    'Cirrus',
    'Launch',
    sceneBackdrop('clouds', '#2440ff', '#f8f9fb', {
      density: 46,
      seed: 5,
      clear: 'bottom',
    }),
    [
      icon('ring', 76, 408, 74, '#0b0b0d'),
      text('Cirrus', 170, 400, 84, { weight: 600 }),
      text('Weather data, without the fog', 80, 504, 34, {
        ...caption,
        color: '#4a4d5c',
      }),
    ],
  ),
  template('even', 'Even', 'Launch', plain('#f3f2ee'), [
    block(600, 0, 600, 630, '#173f35', { name: 'Half', radius: 0 }),
    text('Ev', 595, 178, 264, { ...even, align: 'right', color: '#173f35' }),
    text('en', 605, 178, 264, { ...even, color: '#f3f2ee' }),
    text('Shared bills', 64, 540, 30, { ...caption, color: '#173f35' }),
    text('Settled in one tap', 1136, 540, 30, {
      ...caption,
      align: 'right',
      color: '#f3f2ee',
    }),
  ]),
  template(
    'halo',
    'Halo',
    'Launch',
    backdrop({
      kind: 'gradient',
      gradient: {
        type: 'linear',
        angle: 135,
        stops: ['#ffe9dd', '#ff9a68', '#f5511c'],
      },
      grain: 10,
    }),
    [
      picture('board', 720, 460, 1190, {
        frame: 'glass',
        edge: 18,
        edgeOpacity: 36,
        radius: 30,
        shadow: 40,
      }),
    ],
  ),
  template(
    'summit',
    'Summit',
    'Writing',
    backdrop({ kind: 'wallpaper', wallpaper: 'snow-signal' }),
    [
      text('Notes from\nthe north face', 1126, 68, 104, {
        align: 'right',
        font: 'instrument',
        weight: 400,
        tracking: -0.025,
        lineHeight: 0.94,
        color: '#fff8f0',
      }),
      text('A journal of slow travel', 1122, 298, 28, {
        ...caption,
        align: 'right',
        color: '#e4d6ff',
      }),
    ],
  ),
  template(
    'release',
    'Release',
    'Docs',
    backdrop({
      kind: 'wallpaper',
      ...dressed('signal', [
        '#09110f',
        '#083a31',
        '#0b9667',
        '#aef34c',
        '#efffbe',
      ]),
      seed: 17,
      studio: { ...gradients.signal.settings, surface: 'Pixel', size: 62 },
    }),
    [
      text('v4.0', 72, 372, 148, {
        font: 'departure',
        weight: 400,
        color: '#b6f34a',
        tracking: -0.06,
        lineHeight: 1,
      }),
      text('Streaming, retries and types', 78, 526, 28, {
        font: 'mono',
        weight: 400,
        color: '#e9f7d2',
        tracking: -0.03,
      }),
    ],
  ),
  template(
    'monolith',
    'Monolith',
    'Portfolio',
    sceneBackdrop('ring', '#f4f4f6', '#09090a', {
      density: 50,
      seed: 1,
      effect: { cell: 3 },
      clear: 'left',
    }),
    [
      text('Monolith', 72, 70, 40, { color: '#ffffff', weight: 560 }),
      text('Objects for\nquiet rooms', 72, 402, 84, {
        color: '#ffffff',
        weight: 520,
        lineHeight: 0.98,
      }),
    ],
  ),
  template(
    'changelog',
    'Changelog',
    'Docs',
    backdrop({
      kind: 'solid',
      color: '#ffffff',
      pattern: 'rails',
      patternOpacity: 14,
    }),
    [
      createShape({
        x: 206,
        y: 128,
        width: 150,
        height: 44,
        radius: 22,
        fill: '#e9ecff',
        name: 'Tag',
      }),
      text('June 2026', 206, 112, 24, {
        ...caption,
        align: 'center',
        weight: 520,
        color: '#2440ff',
      }),
      text('Drafts now sync\nwhile you type', 128, 184, 76, {
        weight: 580,
        lineHeight: 1,
      }),
      text('Offline edits merge by themselves.', 132, 372, 28, {
        ...caption,
        color: '#62626c',
      }),
      picture('keys', 892, 452, 560),
    ],
  ),
  template(
    'vermilion',
    'Vermilion',
    'Portfolio',
    sceneBackdrop('sun', '#17171a', '#f5411c', {
      density: 46,
      seed: 1.35,
      effect: { cell: 5, kind: 'halftone' },
    }),
    [
      text('VERMILION', 600, 34, 300, {
        font: 'bebas',
        align: 'center',
        color: '#fff3ea',
        tracking: 0.01,
        lineHeight: 0.95,
      }),
      text('Selected posters, 2019 to 2026', 600, 552, 26, {
        ...caption,
        align: 'center',
        weight: 500,
        color: '#fff3ea',
      }),
    ],
  ),
  template('tempo', 'Tempo', 'Launch', plain('#dcdfd6'), [
    createShape({
      shape: 'line',
      name: 'Pendulum',
      x: 900,
      y: 330,
      width: 560,
      height: 7,
      strokeWidth: 7,
      stroke: '#1b1d18',
      rotation: -74,
    }),
    createShape({
      shape: 'ellipse',
      name: 'Weight',
      x: 958,
      y: 128,
      width: 92,
      height: 92,
      fill: '#f2502a',
    }),
    block(700, 596, 240, 34, '#1b1d18', { name: 'Base', radius: 0 }),
    text('Tempo', 64, 50, 104, {
      weight: 520,
      tracking: -0.055,
      color: '#1b1d18',
    }),
    text('A metronome for slow practice', 68, 540, 30, {
      ...caption,
      color: '#4f5349',
    }),
  ]),
  template(
    'essay',
    'Essay',
    'Writing',
    backdrop({ kind: 'solid', color: '#f1f0f6' }),
    [
      picture('ring', 890, 315, 500, {
        height: 510,
        radius: 28,
        shadow: 0,
        effect: {
          ...noEffect,
          kind: 'diffuse',
          cell: 3,
          ink: '#3a1fb8',
          paper: '#dcd6ff',
        },
      }),
      text('The shape\nof a good\ndefault', 72, 96, 92, {
        font: 'newsreader',
        weight: 440,
        tracking: -0.04,
        lineHeight: 0.98,
        color: '#1d1440',
      }),
      text('Essay, 9 minutes', 76, 506, 28, { ...caption, color: '#6a6391' }),
    ],
  ),
  template(
    'orbital',
    'Orbital',
    'Docs',
    backdrop({ kind: 'wallpaper', wallpaper: 'acid-shift' }),
    [
      icon('terminal', 72, 72, 62, '#cfff12'),
      text('orbital\ndeploy', 72, 222, 88, {
        font: 'mono',
        weight: 500,
        color: '#f8f9f4',
        lineHeight: 1.02,
        tracking: -0.06,
      }),
      text('Ship to 30 regions\nfrom one command', 76, 459, 30, {
        font: 'mono',
        weight: 400,
        color: '#c3c4bc',
        tracking: -0.03,
        lineHeight: 1.32,
      }),
    ],
  ),
  template('shelf', 'Shelf', 'Writing', plain('#eceeec'), [
    text('Seven books\nfor a long\nwinter', 64, 54, 104, {
      font: 'newsreader',
      weight: 400,
      tracking: -0.045,
      lineHeight: 0.96,
      color: '#16181d',
    }),
    ...books(716, 530),
    block(640, 530, 560, 6, '#16181d', { name: 'Shelf', radius: 0 }),
    text('Reading list', 67, 540, 30, { ...caption, color: '#5d635f' }),
  ]),
  template(
    'ridgeline',
    'Ridgeline',
    'Portfolio',
    backdrop({ kind: 'wallpaper', wallpaper: 'afterglow' }),
    [
      text('Alma Reyes', 76, 64, 76, { weight: 560, color: '#201934' }),
      text('Landscape architect, Lisbon', 80, 148, 30, {
        ...caption,
        color: '#392442',
      }),
    ],
  ),
  template(
    'frequency',
    'Frequency',
    'Launch',
    backdrop({ kind: 'wallpaper', wallpaper: 'violet-prism' }),
    [
      text('A podcast\nabout quiet\nmachines', 72, 74, 74, {
        weight: 600,
        lineHeight: 0.98,
        color: '#fff9ff',
      }),
      text('New episodes on Thursdays', 76, 520, 28, {
        ...caption,
        weight: 500,
        color: '#e2cfed',
      }),
      picture('player', 830, 372, 700),
    ],
  ),
  template('stairs', 'Stairs', 'Portfolio', plain('#e9b4a6'), [
    ...[0, 1, 2, 3, 4, 5].map((step) =>
      block(600 + step * 100, 540 - step * 90, 101, 90 + step * 90, '#fbf1ea', {
        name: 'Step',
        radius: 0,
      }),
    ),
    text('Hadley Moss\nArchitects', 64, 54, 86, {
      weight: 520,
      tracking: -0.05,
      lineHeight: 1,
      color: '#431711',
    }),
  ]),
]
