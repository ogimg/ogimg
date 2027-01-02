import { createShape } from '../create'
import { artwork, block, icon, type Template, template } from './kit'
import { line, title } from './originals'

const serif = {
  font: 'instrument',
  weight: 400,
  tracking: -0.03,
  lineHeight: 0.96,
} as const

/** One drawing in hairlines, one name and one line of words. */
export const lines: Template[] = [
  template(
    'perihelion',
    'Perihelion',
    'Art',
    artwork('comet', '#c9d4ff', '#0b0e1c'),
    [
      title('Perihelion', 72, 62, 142, { ...serif, color: '#f3f5ff' }),
      line('Letters about the night sky', 78, 212, { color: '#c9d4ff' }),
    ],
  ),
  template(
    'longhand',
    'Longhand',
    'Art',
    artwork('ribbon', '#1d4a36', '#f5f3ec'),
    [
      title('Longhand', 72, 60, 128, {
        font: 'newsreader',
        weight: 440,
        tracking: -0.05,
        color: '#14261d',
      }),
      line('Essays that take their time', 78, 196, { color: '#14261d' }),
    ],
  ),
  template(
    'cairn',
    'Cairn',
    'Art',
    artwork('contour', '#b8481d', '#f6ecdc', { clear: 'left' }),
    [
      icon('peak', 76, 236, 84, '#3a150a'),
      title('Cairn', 180, 222, 104, { color: '#3a150a' }),
      line('Trail maps that work offline', 78, 352, { color: '#3a150a' }),
    ],
  ),
  template(
    'undertow',
    'Undertow',
    'Art',
    artwork('echo', '#7df0d0', '#05201e', { clear: 'left' }),
    [
      icon('drop', 76, 72, 64, '#7df0d0'),
      title('Hear it\nbefore they do', 72, 378, 92, {
        font: 'host',
        weight: 540,
        lineHeight: 0.98,
        color: '#ecfffa',
      }),
    ],
  ),
  template(
    'meridian',
    'Meridian',
    'Art',
    artwork('globe', '#15171c', '#ffffff'),
    [
      title('Meridian', 72, 238, 98),
      line('One clock for every office', 77, 358),
    ],
  ),
  template('tenths', 'Tenths', 'Art', artwork('dial', '#1b1c19', '#e6e6e0'), [
    createShape({
      shape: 'line',
      name: 'Hand',
      x: 812,
      y: 442,
      width: 640,
      height: 5,
      strokeWidth: 5,
      stroke: '#f2401c',
      rotation: 51.4,
    }),
    createShape({
      shape: 'ellipse',
      name: 'Hub',
      x: 1010,
      y: 690,
      width: 190,
      height: 190,
      fill: '#f2401c',
    }),
    title('Tenths', 72, 62, 116, { font: 'host', color: '#1b1c19' }),
    line('A stopwatch for small races', 78, 190, { color: '#1b1c19' }),
  ]),
  template(
    'fairwind',
    'Fairwind',
    'Art',
    artwork('terrain', '#dfe6ff', '#1f3bf0'),
    [
      title('Fairwind', 72, 62, 124, { color: '#ffffff' }),
      line('Wind maps for small boats', 79, 196, { color: '#ffffff' }),
    ],
  ),
  template(
    'plainly',
    'Plainly',
    'Art',
    artwork('rosette', '#0e5b42', '#e4f0e8'),
    [
      title('Plainly', 72, 218, 138, {
        font: 'gloock',
        weight: 400,
        tracking: -0.02,
        color: '#0b3a2b',
      }),
      line('Money, on one page', 79, 384, { color: '#0b3a2b' }),
    ],
  ),
  template(
    'slow-growth',
    'Slow growth',
    'Art',
    artwork('shell', '#8a3a1c', '#fbf1e6'),
    [
      title('At the\nspeed of\na shell', 72, 66, 132, {
        ...serif,
        color: '#3c160a',
      }),
      line('An essay on slow growth', 77, 524, { color: '#3c160a' }),
    ],
  ),
  template(
    'loom',
    'Loom',
    'Art',
    artwork('tiles', '#5b3fd6', '#efeafd', { seed: 1.4 }),
    [
      block(315, 210, 630, 210, '#efeafd', { name: 'Ground', radius: 0 }),
      icon('pinwheel', 430, 258, 84, '#25136b'),
      title('Loom', 538, 244, 110, { color: '#25136b' }),
    ],
  ),
  template(
    'stockpile',
    'Stockpile',
    'Art',
    artwork('blocks', '#1d1603', '#ffce3a', { seed: 0.4 }),
    [
      title('Stockpile', 72, 380, 108, {
        font: 'grotesk',
        weight: 600,
        color: '#1d1603',
      }),
      line('Storage that grows in steps', 78, 510, { color: '#1d1603' }),
    ],
  ),
  template('arcade', 'Arcade', 'Art', artwork('arches', '#a53a20', '#f7dfd2'), [
    title('Ines Moreau', 72, 62, 104, {
      font: 'host',
      weight: 540,
      color: '#4a150a',
    }),
    line('Architect, Marseille', 78, 184, { color: '#4a150a' }),
  ]),
]
