import { createImage, createShape, noEffect } from '../create'
import { type GalleryId, galleryPath } from '../gallery'
import type { ImageLayer, Layer, TextLayer } from '../types'
import {
  artwork,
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

const rule = (x: number, y: number, width: number, color: string) =>
  block(x, y, width, 2, color, { name: 'Rule', radius: 0 })

const disc = (x: number, y: number, size: number, fill: string) =>
  createShape({
    shape: 'ellipse',
    name: 'Circle',
    x,
    y,
    width: size,
    height: size,
    fill,
  })

/** A photo from the gallery, cropped to a box. */
const photo = (
  id: GalleryId,
  x: number,
  y: number,
  width: number,
  height: number,
  patch: Partial<ImageLayer> = {},
) =>
  createImage({
    name: 'Photo',
    asset: galleryPath(id),
    ratio: 1672 / 941,
    x: x + width / 2,
    y: y + height / 2,
    width,
    height,
    radius: 0,
    shadow: 0,
    ...patch,
  })

/** The frame and handles around something that is selected. */
function selection(
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
): Layer[] {
  const size = 20
  return [
    block(x, y, width, height, '', {
      name: 'Selection',
      radius: 0,
      stroke: color,
      strokeWidth: 4,
    }),
    ...[
      [x, y],
      [x + width, y],
      [x, y + height],
      [x + width, y + height],
    ].map(([cx, cy]) =>
      block(cx - size / 2, cy - size / 2, size, size, '#ffffff', {
        name: 'Handle',
        radius: 3,
        stroke: color,
        strokeWidth: 4,
      }),
    ),
  ]
}

const work = (y: number, year: string, name: string, kind: string) => [
  rule(72, y, 1056, '#d9d9d4'),
  small(year, 72, y + 22, '#8b8b84'),
  small(name, 260, y + 22, '#141412', { weight: 500 }),
  small(kind, 1128, y + 22, '#8b8b84', { align: 'right' }),
]

/** Covers for one person's work. Each one starts from what they do. */
export const people: Template[] = [
  template('hello', 'Hello', 'Portfolio', plain('#f6f5f1'), [
    say('Hi, I’m Juno.\nI make software\nfeel calm.', 72, 72, 128, '#17171a', {
      lineHeight: 1.02,
    }),
    small('Product designer, working from Porto', 76, 530, '#85837b'),
  ]),
  template('selected', 'Selected', 'Portfolio', plain('#ffffff'), [
    ...selection(150, 196, 820, 190, '#2440ff'),
    say('Remi Castel', 560, 220, 136, '#0d0d10', { align: 'center' }),
    icon('cursor', 966, 392, 54, '#2440ff'),
    block(800, 452, 330, 66, '#2440ff', { name: 'Tag', radius: 20 }),
    small('Interface designer', 965, 465, '#ffffff', {
      align: 'center',
      weight: 500,
    }),
  ]),
  template('print', 'Print', 'Portfolio', plain('#efeeea'), [
    photo('sea-glass', 72, 64, 700, 502),
    say('Isla\nBrandt', 828, 58, 92, '#1a1a18', { lineHeight: 0.98 }),
    small('Coastline no. 4\nArchival print\n70 × 50 cm', 832, 436, '#77756d', {
      lineHeight: 1.36,
    }),
  ]),
  template('ledger-of-work', 'Selected work', 'Portfolio', plain('#fafaf8'), [
    say('Selected work', 72, 62, 92, '#141412'),
    ...work(244, '2026', 'A map for night buses', 'Product'),
    ...work(326, '2025', 'Type for a bakery', 'Identity'),
    ...work(408, '2024', 'Forty quiet icons', 'Icons'),
    ...work(490, '2023', 'The slow clock', 'Hardware'),
    rule(72, 572, 1056, '#d9d9d4'),
  ]),
  template('nameplate', 'Nameplate', 'Portfolio', plain('#163d2c'), [
    small('Ada', 74, 66, '#e9f5d9', { size: 44, weight: 500 }),
    small('Set designer', 1126, 66, '#a9c8a3', { size: 44, align: 'right' }),
    text('VERMEIL', 600, 226, 364, {
      font: 'anton',
      weight: 400,
      align: 'center',
      tracking: -0.01,
      lineHeight: 1,
      color: '#e9f5d9',
    }),
  ]),
  template('paints', 'Paints', 'Portfolio', plain('#fbf8f2'), [
    ...['#1f2a44', '#3d6b57', '#e4b23c', '#e8643a', '#f0b9c4', '#c9d8e6'].map(
      (color, i) =>
        block(i * 200, 330, 200, 300, color, { name: 'Paint', radius: 0 }),
    ),
    say('Theo Marchetti', 72, 66, 108, '#1b1a17'),
    small('Color for buildings, trains and one lighthouse', 77, 196, '#7b766a'),
  ]),
  template('available', 'Available', 'Portfolio', plain('#101113'), [
    block(72, 72, 372, 72, '#1d2023', { name: 'Status', radius: 36 }),
    disc(112, 108, 18, '#35d07f'),
    small('Open to new work', 138, 87, '#dfe3e6', { weight: 500 }),
    say('Mika Torvald', 72, 376, 124, '#ffffff'),
    small('Design engineer, Helsinki', 77, 520, '#8c949b'),
  ]),
  template('portrait', 'Portrait', 'Portfolio', plain('#e7ecdf'), [
    photo('lotus-hour', 656, 82, 466, 466, { radius: 233 }),
    say('Wren\nOsei', 72, 176, 142, '#1f2b1c', {
      font: 'instrument',
      weight: 400,
      tracking: -0.03,
      lineHeight: 0.92,
    }),
    small('Botanical painter', 78, 462, '#64725c'),
  ]),
  template('byline', 'Byline', 'Portfolio', plain('#ffffff'), [
    text('I write slowly\nabout fast things.', 72, 64, 128, {
      font: 'newsreader',
      weight: 400,
      tracking: -0.045,
      lineHeight: 1,
      color: '#131313',
    }),
    rule(72, 500, 64, '#131313'),
    small('Clara Ostrom, essays and reporting', 72, 528, '#6f6f6f'),
  ]),
  template('specimen', 'Specimen', 'Portfolio', plain('#ff6b3d'), [
    text('Ag', 520, 60, 500, {
      font: 'fraunces',
      weight: 600,
      tracking: -0.04,
      lineHeight: 1,
      color: '#2a0d04',
    }),
    say('Pavel\nDrozd', 72, 66, 100, '#2a0d04', { lineHeight: 0.98 }),
    small('Draws letters', 76, 530, '#5e1f0b'),
  ]),
  template('reel', 'Reel', 'Portfolio', plain('#0a0a0b'), [
    photo('afterglow', -4, 88, 1208, 454),
    say('Sol Ibarra', 72, 404, 92, '#ffffff'),
    small('Showreel 2026', 72, 24, '#9b9ba1', { size: 28 }),
    text('00:01:24', 1128, 24, 28, {
      font: 'mono',
      weight: 400,
      align: 'right',
      tracking: -0.02,
      color: '#9b9ba1',
    }),
    small('Director of photography', 72, 568, '#9b9ba1', { size: 28 }),
  ]),
  template('whoami', 'Who am I', 'Portfolio', plain('#f3f4f8'), [
    text('$ whoami', 72, 72, 44, {
      font: 'mono',
      weight: 400,
      tracking: -0.04,
      color: '#8a90a6',
    }),
    text('nadia', 66, 204, 232, {
      font: 'mono',
      weight: 500,
      tracking: -0.085,
      lineHeight: 1,
      color: '#12162a',
    }),
    block(668, 226, 28, 200, '#2440ff', { name: 'Caret', radius: 0 }),
    text('builds tools for other builders', 72, 520, 36, {
      font: 'mono',
      weight: 400,
      tracking: -0.04,
      color: '#5b617a',
    }),
  ]),
  template('overlap', 'Overlap', 'Portfolio', plain('#f2e9ff'), [
    createShape({
      shape: 'ellipse',
      name: 'Art',
      x: 752,
      y: 315,
      width: 400,
      height: 400,
      fill: '#ff8a5c',
      opacity: 92,
    }),
    createShape({
      shape: 'ellipse',
      name: 'Code',
      x: 942,
      y: 315,
      width: 400,
      height: 400,
      fill: '#5b46f5',
      opacity: 78,
    }),
    say('Yuki\nAmado', 72, 66, 122, '#1e1147', { lineHeight: 0.96 }),
    small('Half art, half code', 77, 530, '#6c5f94'),
  ]),
  template(
    'sounding',
    'Sounding',
    'Portfolio',
    artwork('echo', '#17181b', '#f4f4f2', { clear: 'left', seed: 2.4 }),
    [
      say('Lena Hartig', 72, 236, 100, '#17181b'),
      small('Sound for film', 76, 358, '#6f7074'),
    ],
  ),
  template(
    'thread',
    'Thread',
    'Portfolio',
    artwork('ribbon', '#e0442e', '#fff6f1', { seed: 3.3 }),
    [
      say('Noemi Fiala', 72, 62, 108, '#3b0f09'),
      small('Textile designer', 76, 530, '#95594d'),
    ],
  ),
  template(
    'plot',
    'Plot',
    'Portfolio',
    artwork('beads', '#1c1d21', '#ffffff', { seed: 3.6, clear: 'left' }),
    [
      say('Otis\nFarrow', 72, 70, 116, '#1c1d21', { lineHeight: 0.96 }),
      small('Draws with data', 77, 530, '#7a7b82'),
    ],
  ),
]
