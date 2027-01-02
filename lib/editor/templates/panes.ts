import { createShape } from '../create'
import { frostedGlass } from '../glass'
import type { Glass, Layer } from '../types'
import { name, tile } from './glass-kit'
import {
  artwork,
  block,
  caption,
  clear,
  icon,
  type Template,
  template,
  text,
  wall,
} from './kit'

const lens: Glass = { edge: 80, bend: 96, frost: 0, tint: 0 }

const ball = (
  x: number,
  y: number,
  size: number,
  glass = lens,
  label = 'Ball',
) =>
  createShape({
    shape: 'ellipse',
    name: label,
    x,
    y,
    width: size,
    height: size,
    fill: '#ffffff',
    glass,
  })

/** A hand of a clock, from the middle outward. */
function hand(
  x: number,
  y: number,
  length: number,
  width: number,
  degrees: number,
): Layer {
  const angle = ((degrees - 90) * Math.PI) / 180
  return createShape({
    name: 'Hand',
    x: x + (Math.cos(angle) * length) / 2,
    y: y + (Math.sin(angle) * length) / 2,
    width: length,
    height: width,
    radius: width / 2,
    rotation: degrees - 90,
    fill: '#ffffff',
  })
}

/** A frosted note with a tile, a name and a line. */
const note = (
  y: number,
  mark: Parameters<typeof icon>[0],
  head: string,
  body: string,
) => [
  block(300, y, 600, 128, '#ffffff', {
    name: 'Note',
    radius: 40,
    glass: { ...frostedGlass, tint: 16 },
  }),
  block(326, y + 26, 76, 76, '#ffffff', { name: 'Tile', radius: 22 }),
  icon(mark, 346, y + 46, 36, '#0c3a33'),
  text(head, 430, y + 28, 32, { ...caption, weight: 560, color: '#ffffff' }),
  text(body, 430, y + 68, 26, { ...caption, color: '#d3efe6' }),
]

/** Liquid glass over photos, and over drawings that it bends. */
export const panes: Template[] = [
  template(
    'loupe',
    'Loupe',
    'Glass',
    artwork('tiles', '#2036ff', '#eef1ff', { clear: 'left', seed: 0.7 }),
    [
      ball(
        846,
        315,
        450,
        clear({ edge: 30, bend: 78, frost: 0, tint: 6 }),
        'Lens',
      ),
      text('Look\ntwice', 72, 176, 150, {
        ...name,
        lineHeight: 0.94,
        color: '#0b1266',
      }),
    ],
  ),
  template('weightless', 'Weightless', 'Glass', wall('ultra-step'), [
    ball(330, 470, 210),
    ball(640, 330, 260),
    ball(1000, 196, 330),
    text('Weightless', 72, 58, 104, { ...name, color: '#ffffff' }),
  ]),
  template('reeds', 'Reeds', 'Glass', wall('marigold-mesh'), [
    ...[250, 340, 430, 490, 400, 310, 380, 470].map((tall, i) =>
      block(64 + i * 70, 590 - tall, 58, tall, '#ffffff', {
        name: 'Reed',
        radius: 29,
        glass: clear({ edge: 92, bend: 96, frost: 0, tint: 10 }),
      }),
    ),
    text('Reeds', 1128, 380, 132, {
      align: 'right',
      font: 'instrument',
      weight: 400,
      tracking: -0.03,
      color: '#4b1c05',
    }),
    text('Wind, turned into music', 1126, 522, 34, {
      ...caption,
      align: 'right',
      color: '#7a3b17',
    }),
  ]),
  template('golden-hour', 'Golden hour', 'Glass', wall('afterglow'), [
    ball(
      844,
      300,
      420,
      clear({ edge: 34, bend: 84, frost: 26, tint: 12 }),
      'Clock',
    ),
    ...[0, 90, 180, 270].map((degrees) => {
      const angle = (degrees * Math.PI) / 180
      return createShape({
        name: 'Mark',
        shape: 'ellipse',
        x: 844 + Math.cos(angle) * 158,
        y: 300 + Math.sin(angle) * 158,
        width: 12,
        height: 12,
        fill: '#ffffff',
      })
    }),
    hand(844, 300, 92, 16, 206),
    hand(844, 300, 136, 10, 318),
    createShape({
      shape: 'ellipse',
      name: 'Pin',
      x: 844,
      y: 300,
      width: 30,
      height: 30,
      fill: '#ffffff',
    }),
    text('Golden\nhour', 72, 62, 132, {
      ...name,
      lineHeight: 0.94,
      color: '#ffffff',
    }),
  ]),
  template('do-not-disturb', 'Do not disturb', 'Glass', wall('violet-fan'), [
    block(570, 168, 520, 252, '#ffffff', {
      name: 'Switch',
      radius: 126,
      glass: clear({ edge: 52, bend: 92, frost: 14, tint: 14 }),
    }),
    createShape({
      shape: 'ellipse',
      name: 'Knob',
      x: 964,
      y: 294,
      width: 204,
      height: 204,
      fill: '#ffffff',
      shadow: 40,
    }),
    icon('moon', 924, 254, 80, '#4a16a8'),
    text('Quiet,\nplease', 72, 352, 126, {
      ...name,
      lineHeight: 0.94,
      color: '#ffffff',
    }),
  ]),
  template('chord', 'Chord', 'Glass', wall('solar-bend'), [
    ...tile(
      'command',
      560,
      268,
      268,
      '#ffffff',
      clear({ edge: 60, bend: 94, frost: 8, tint: 12 }),
    ),
    block(860, 268, 268, 268, '#ffffff', {
      name: 'Key',
      radius: 78,
      glass: clear({ edge: 60, bend: 94, frost: 8, tint: 12 }),
    }),
    text('K', 994, 316, 156, {
      font: 'host',
      weight: 600,
      align: 'center',
      tracking: 0,
      lineHeight: 1.1,
      color: '#ffffff',
    }),
    text('Two keys\naway', 72, 62, 124, {
      ...name,
      lineHeight: 0.94,
      color: '#ffffff',
    }),
  ]),
  template('morning-post', 'Morning post', 'Glass', wall('firefly-bend'), [
    ...note(86, 'check', 'Build finished', '214 tests, all green'),
    ...note(234, 'chat', 'Two new replies', 'On the pricing page'),
    ...note(382, 'moon', 'Quiet until nine', 'Nothing else can ring'),
  ]),
  template('onward', 'Onward', 'Glass', wall('citron-orbit'), [
    {
      ...icon('arrow', 500, 82, 480, '#ffffff'),
      glass: clear({ edge: 70, bend: 94, frost: 4, tint: 14 }),
    },
    text('Onward', 72, 62, 128, { ...name, color: '#f6ffd9' }),
  ]),
  template(
    'tendril',
    'Tendril',
    'Glass',
    artwork('ribbon', '#ff8fb4', '#16070f', { seed: 0.5 }),
    [
      ...tile(
        'clover',
        806,
        168,
        286,
        '#ffffff',
        clear({ edge: 40, bend: 72, frost: 4, tint: 10 }),
      ),
      text('Tendril', 72, 62, 124, { ...name, color: '#ffffff' }),
      text('Plants that text you back', 78, 200, 36, {
        ...caption,
        color: '#ffc3d6',
      }),
    ],
  ),
  template('within-reach', 'Within reach', 'Glass', wall('silver-inlet'), [
    block(230, 372, 740, 168, '#ffffff', {
      name: 'Dock',
      radius: 56,
      glass: clear({ edge: 42, bend: 84, frost: 26, tint: 16 }),
    }),
    ...(
      [
        ['play', '#ff5470', '#ffffff'],
        ['chat', '#ffffff', '#16205c'],
        ['bolt', '#ffd23e', '#3a2a00'],
        ['globe', '#3f6bff', '#ffffff'],
        ['heart', '#ffffff', '#ff3b5c'],
      ] as const
    ).flatMap(([mark, fill, ink], i) => [
      block(262 + i * 138, 400, 112, 112, fill, { name: 'App', radius: 32 }),
      icon(mark, 290 + i * 138, 428, 56, ink),
    ]),
    text('All within reach', 600, 128, 108, {
      ...name,
      align: 'center',
      color: '#ffffff',
    }),
  ]),
  template(
    'aura',
    'Aura',
    'Glass',
    artwork('petals', '#ff6a3c', '#fff1e6', { zoom: 150, seed: 0.5 }),
    [
      text('aura', 700, 96, 400, {
        font: 'outfit',
        weight: 700,
        align: 'center',
        tracking: -0.05,
        lineHeight: 1,
        color: '#ffffff',
        glass: clear({ edge: 76, bend: 94, frost: 4, tint: 12 }),
      }),
    ],
  ),
  template('keepsake', 'Keepsake', 'Glass', wall('pearl-pressure'), [
    {
      ...icon('heart', 690, 104, 420, '#ff3d6e'),
      glass: clear({ edge: 80, bend: 94, frost: 4, tint: 46 }),
    },
    text('Keep the\ngood ones', 72, 350, 112, {
      ...name,
      lineHeight: 0.96,
      color: '#2b1d1a',
    }),
  ]),
]
