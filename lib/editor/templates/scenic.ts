import { createScribble, noEffect, sceneBackdrop } from '../create'
import type { Layer, TextLayer } from '../types'
import {
  backdrop,
  block,
  caption,
  icon,
  picture,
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
    weight: 560,
    tracking: -0.055,
    lineHeight: 1,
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

/** Written with a marker, in the middle. */
const written = (value: string, y: number, size: number, color: string) =>
  text(value, 600, y, size, {
    font: 'mynerve',
    weight: 400,
    tracking: -0.02,
    lineHeight: 1,
    align: 'center',
    color,
  })

/**
 * Pasture is drawn on 25 squares to the line, and its stitches on 14, so these
 * sizes keep every square on whole pixels.
 */
const pixels = (
  value: string,
  y: number,
  squares: number,
  patch: Partial<TextLayer> = {},
) =>
  text(value, 600, y, squares * 25, {
    font: 'pasture',
    weight: 400,
    tracking: 0,
    lineHeight: 1,
    align: 'center',
    color: '#ffffff',
    ...patch,
  })

const stitched = (
  value: string,
  y: number,
  squares: number,
  color = '#ffffff',
) =>
  text(value, 600, y, squares * 14, {
    font: 'pasture-stitch',
    weight: 400,
    tracking: 0,
    lineHeight: 1,
    align: 'center',
    color,
  })

/** The frame and handles around something that is selected. */
function selection(
  x: number,
  y: number,
  width: number,
  height: number,
): Layer[] {
  const size = 14
  const corners = [x, x + width].flatMap((cx) =>
    [y, y + height].map((cy) => [cx, cy]),
  )
  return [
    block(x, y, width, height, '', {
      name: 'Selection',
      radius: 0,
      stroke: '#ffffff',
      strokeWidth: 2,
      opacity: 70,
    }),
    ...corners.map(([cx, cy]) =>
      block(cx - size / 2, cy - size / 2, size, size, '#ffffff', {
        name: 'Handle',
        radius: 2,
      }),
    ),
  ]
}

/** One picture, one name, and a lot of air. */
export const scenic: Template[] = [
  template('goodfield', 'Goodfield', 'Launch', wall('hillside'), [
    pixels('Goodfield', 262, 6),
  ]),
  template('small-wins', 'Small wins', 'Writing', wall('cobalt-paper'), [
    written('small wins', 214, 184, '#ffffff'),
  ]),
  template('juno-hale', 'Juno Hale', 'Portfolio', wall('reeded-dawn'), [
    icon('arch', 72, 72, 84, '#f0562a'),
    say('Juno Hale', 72, 372, 116, '#1c1512'),
    small('Designs tools for people who draw', 77, 512, '#8a766c'),
  ]),
  template('sway', 'Sway', 'Launch', wall('velvet-stage'), [
    ...selection(306, 205, 588, 200),
    picture('bloom', 410, 305, 176),
    say('Sway', 520, 224, 148, '#ffffff', { weight: 600 }),
  ]),
  template('ines-marlow', 'Ines Marlow', 'Portfolio', plain('#ffffff'), [
    picture('ball', 600, 228, 264, {
      effect: {
        kind: 'dither',
        cell: 4,
        ink: '#2440ff',
        paper: '#ffffff',
        color: false,
      },
    }),
    text('ines marlow', 600, 430, 84, {
      font: 'geist-dots',
      weight: 400,
      tracking: 0,
      lineHeight: 1,
      align: 'center',
      color: '#17171a',
    }),
  ]),
  template('june-picnic', 'June picnic', 'Art', wall('white-meadow'), [
    stitched('june picnic', 92, 12),
    icon('cursor', 1040, 236, 46, '#ffffff'),
  ]),
  template(
    'plain-page',
    'Plain page',
    'Code',
    sceneBackdrop('page', '#15151a', '#ffffff'),
    [
      icon('clover', 124, 72, 52, '#15151a'),
      say('Read the manual,\nit is short', 120, 200, 104, '#15151a', {
        lineHeight: 1.02,
      }),
      small('Getting started', 124, 498, '#15151a', { weight: 500 }),
      small('4 min', 1076, 498, '#8b8b93', { align: 'right' }),
    ],
  ),
  template('tidepool', 'Tidepool', 'Launch', wall('reeded-tide'), [
    icon('drop', 72, 72, 68, '#1f4fe0'),
    say('Tidepool', 72, 372, 128, '#0c1a3a'),
    small('Shared notes that settle by themselves', 77, 520, '#5a6c92'),
  ]),
  template('slow-letters', 'Slow letters', 'Writing', wall('lavender'), [
    pixels('Slow letters', 268, 5),
  ]),
  template('hello-yellow', 'Hello', 'Portfolio', plain('#ffd23f'), [
    written('hi, it’s Bo', 196, 190, '#1b1708'),
    createScribble({
      scribble: 'underline',
      x: 690,
      y: 420,
      width: 330,
      color: '#1b1708',
      strokeWidth: 7,
    }),
  ]),
  template(
    'sections',
    'Sections',
    'Launch',
    sceneBackdrop('sections', '#15151a', '#ffffff'),
    [
      icon('pinwheel', 566, 140, 68, '#2440ff'),
      say('Plainly', 600, 232, 132, '#15151a', { align: 'center' }),
      small('Contracts in words you use', 600, 382, '#77777f', {
        align: 'center',
      }),
    ],
  ),
  template('polar', 'Polar', 'Launch', wall('polar-stage'), [
    say('Northlight', 600, 196, 164, '#ffffff', { align: 'center' }),
    small('Weather for people who go anyway', 600, 372, '#d4f4f2', {
      align: 'center',
    }),
  ]),
  template('nocturne', 'Nocturne', 'Art', wall('nightfield'), [
    pixels('Nocturne', 250, 6, { color: '#e6efff' }),
  ]),
  template('late-edition', 'Late edition', 'Writing', wall('reeded-dusk'), [
    say('What the city\nsounds like\nat four', 72, 68, 112, '#ffffff', {
      lineHeight: 1.02,
    }),
    small('A listening guide', 77, 520, '#b79bb0'),
  ]),
  template('harvest', 'Harvest', 'Writing', wall('barley'), [
    pixels('The harvest issue', 52, 4, { color: '#3b2408' }),
  ]),
  template(
    'kit-moreau',
    'Kit Moreau',
    'Portfolio',
    sceneBackdrop('sections', '#ffffff', '#0d0d10'),
    [
      icon('hourglass', 562, 166, 76, '#ffffff'),
      say('Kit Moreau', 600, 296, 108, '#ffffff', { align: 'center' }),
      small('Sets type, slowly', 600, 424, '#8d8d98', { align: 'center' }),
    ],
  ),
  template('homework', 'Homework', 'Art', plain('#d8402b'), [
    stitched('homework', 224, 13, '#ffe9d6'),
  ]),
]
