import { getBrand } from '../brands'
import { createShape, noEffect, sceneBackdrop } from '../create'
import { createBrand } from '../logo'
import type { TextLayer } from '../types'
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

const small = (
  value: string,
  x: number,
  y: number,
  color: string,
  patch: Partial<TextLayer> = {},
) => text(value, x, y, 32, { ...caption, color, ...patch })

const logo = (id: string, x: number, y: number, size: number, dark = false) =>
  createBrand(getBrand(id), x, y, size, dark)

/** A white tile with a logo in it, by its center. */
const tile = (id: string, x: number, y: number, size: number) => [
  block(x - size / 2, y - size / 2, size, size, '#ffffff', {
    name: 'Tile',
    radius: size * 0.27,
    shadow: 18,
  }),
  logo(id, x, y, size * 0.56),
]

const stack = [
  'typescript',
  'react',
  'nextdotjs',
  'tailwindcss',
  'nodedotjs',
  'postgresql',
  'redis',
  'docker-legacy',
  'vercel',
  'figma',
]

/** With the logos of what something is made with. Swap them for your own. */
export const stacks: Template[] = [
  template('our-stack', 'Our stack', 'Code', plain('#f4f5f7'), [
    say('What we run on', 72, 62, 104, '#15161a'),
    ...stack.flatMap((id, i) =>
      tile(id, 156 + (i % 5) * 222, 314 + Math.floor(i / 5) * 190, 158),
    ),
  ]),
  template('this-or-that', 'This or that', 'Code', plain('#ffffff'), [
    logo('bun', 336, 262, 236),
    small('or', 600, 236, '#9a9da8', { align: 'center', size: 44 }),
    logo('nodedotjs', 864, 262, 236),
    say('Bun', 336, 440, 60, '#15161a', { align: 'center' }),
    say('Node.js', 864, 440, 60, '#15161a', { align: 'center' }),
  ]),
  template('language-guide', 'Language guide', 'Code', plain('#eef4fc'), [
    say('TypeScript,\nthe good parts', 72, 62, 116, '#12263f'),
    small('A guide in nine short chapters', 77, 524, '#5b7392'),
    logo('typescript', 980, 430, 270),
  ]),
  template('moving-on', 'Moving on', 'Writing', plain('#0e0f13'), [
    logo('jest', 128, 138, 112, true),
    createShape({
      shape: 'arrow',
      name: 'Arrow',
      x: 258,
      y: 138,
      width: 84,
      height: 10,
      stroke: '#6b6e7b',
      strokeWidth: 7,
    }),
    logo('vitest', 388, 138, 112, true),
    say('Why we moved\nour tests', 72, 300, 124, '#f6f6f8'),
  ]),
  template(
    'works-with',
    'Works with',
    'Launch',
    sceneBackdrop('sections', '#15161a', '#ffffff'),
    [
      block(412, 146, 156, 156, '#15161a', { name: 'Tile', radius: 42 }),
      icon('clover', 450, 184, 80, '#ffffff'),
      icon('plus', 582, 206, 36, '#a3a6b1'),
      ...tile('slack', 710, 224, 156),
      say('Now in Slack', 600, 346, 92, '#15161a', { align: 'center' }),
      small('Share a cover without leaving the chat', 600, 458, '#7b7e88', {
        align: 'center',
      }),
    ],
  ),
]
