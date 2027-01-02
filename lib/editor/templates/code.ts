import { noEffect, sceneBackdrop } from '../create'
import { tones } from '../github'
import type { TextLayer } from '../types'
import {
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

const { light } = tones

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

const mono = (
  value: string,
  x: number,
  y: number,
  size: number,
  color: string,
  patch: Partial<TextLayer> = {},
) =>
  text(value, x, y, size, {
    font: 'mono',
    weight: 450,
    tracking: -0.04,
    lineHeight: 1.2,
    color,
    ...patch,
  })

/** For tools, packages, interfaces and everything around them. */
export const code: Template[] = [
  template('terminal', 'Terminal', 'Code', plain('#0b0c10'), [
    mono('$', 76, 196, 92, '#5c5f6d'),
    mono('npx tempo init', 168, 196, 92, '#f4f4f7'),
    icon('tick', 80, 362, 44, '#4ade80'),
    mono('Ready in 1.2 s', 146, 356, 46, '#9a9dab', { tracking: -0.02 }),
    small('The clock, from your command line', 77, 524, '#6c6f7d'),
  ]),
  template('endpoint', 'Endpoint', 'Code', plain('#ffffff'), [
    block(74, 74, 148, 68, light.added, { name: 'Verb', radius: 20 }),
    mono('POST', 148, 90, 32, '#ffffff', { align: 'center', tracking: 0 }),
    mono('/v1/images', 66, 232, 148, light.ink, { tracking: -0.065 }),
    small('Send words, get a picture back', 77, 524, light.quiet),
    mono('200 OK', 1126, 526, 30, light.added, {
      align: 'right',
      tracking: 0,
    }),
  ]),
  template('one-line-fix', 'One line fix', 'Code', plain('#ffffff'), [
    block(0, 150, 1200, 154, '#ffebe9', { name: 'Removed', radius: 0 }),
    block(0, 304, 1200, 154, '#dafbe1', { name: 'Added', radius: 0 }),
    mono('−', 72, 184, 72, light.removed),
    mono('wait(300)', 168, 184, 72, light.ink),
    mono('+', 72, 338, 72, light.added),
    mono('wait(0)', 168, 338, 72, light.ink),
    small('The whole fix', 74, 62, light.quiet),
    small('Why it was there at all', 74, 524, light.ink, { weight: 500 }),
  ]),
  template(
    'package',
    'Package',
    'Code',
    sceneBackdrop('sections', '#17181c', '#ffffff'),
    [
      mono('tempo', 600, 156, 148, '#17181c', {
        align: 'center',
        weight: 500,
        tracking: -0.07,
      }),
      small('Dates and times, 2 kB', 600, 332, '#7b7e88', { align: 'center' }),
      block(430, 404, 340, 68, '#f1f2f5', { name: 'Command', radius: 20 }),
      mono('npm i tempo', 600, 420, 30, '#17181c', {
        align: 'center',
        tracking: -0.01,
      }),
    ],
  ),
  template('not-found', 'Not found', 'Code', wall('buttercup-air'), [
    text('404', 1128, 150, 350, {
      font: 'pasture',
      weight: 400,
      tracking: 0,
      lineHeight: 1,
      align: 'right',
      color: '#ffffff',
    }),
    small('This page went outside', 1122, 500, '#ffffff', {
      align: 'right',
      weight: 500,
      size: 36,
    }),
  ]),
  template('boring-stack', 'Boring stack', 'Code', plain('#f4f5f7'), [
    say('Built with\nboring tools', 72, 62, 124, '#15161a'),
    ...['TypeScript', 'React', 'Postgres', 'Redis'].flatMap((name, i, all) => {
      const width = (value: string) => value.length * 19.8 + 64
      const x =
        74 + all.slice(0, i).reduce((sum, one) => sum + width(one) + 16, 0)
      return [
        block(x, 486, width(name), 76, '#ffffff', {
          name: 'Tool',
          radius: 24,
          shadow: 14,
        }),
        mono(name, x + width(name) / 2, 504, 33, '#15161a', {
          align: 'center',
          tracking: 0,
        }),
      ]
    }),
  ]),
  template('question', 'Question', 'Code', plain('#ffffff'), [
    small('Help', 76, 70, '#2440ff', { weight: 500 }),
    say('How do I move\nmy old links?', 72, 190, 136, '#121317'),
    small('Three steps, about two minutes', 77, 524, '#7b7e88'),
  ]),
]
