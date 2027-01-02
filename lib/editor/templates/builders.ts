import { noEffect, sceneBackdrop } from '../create'
import type { TextLayer } from '../types'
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

const small = (
  value: string,
  x: number,
  y: number,
  color: string,
  patch: Partial<TextLayer> = {},
) => text(value, x, y, 32, { ...caption, color, ...patch })

const plans = [
  ['Now', 'Templates', 'Sizes for\nevery network'],
  ['Next', 'Teams', 'One library,\nmany hands'],
  ['Later', 'An API', 'Covers made\nby your build'],
] as const

/** For the weeks around a launch. */
export const builders: Template[] = [
  template('waitlist', 'Waitlist', 'Launch', wall('afterglow'), [
    say('Almost ready', 600, 72, 132, '#ffffff', { align: 'center' }),
    block(300, 268, 600, 100, '#ffffff', {
      name: 'Field',
      radius: 50,
      shadow: 30,
    }),
    small('you@work.com', 346, 297, '#8b8794'),
    block(664, 280, 224, 76, '#1b1630', { name: 'Button', radius: 38 }),
    small('Join waitlist', 776, 297, '#ffffff', {
      size: 29,
      align: 'center',
      weight: 500,
    }),
  ]),
  template('meetup', 'Meetup', 'Launch', plain('#ffffff'), [
    block(72, 72, 248, 248, '#f3f4f7', { name: 'Date', radius: 60 }),
    small('May', 196, 104, '#f0562a', {
      align: 'center',
      weight: 600,
      size: 40,
    }),
    say('14', 196, 156, 136, '#121317', {
      font: 'geist',
      weight: 500,
      align: 'center',
      lineHeight: 1,
    }),
    say('Show what\nyou’re building', 72, 384, 100, '#121317', {
      lineHeight: 0.98,
    }),
    small('18:30, Lisbon', 1128, 74, '#7b7e88', { align: 'right' }),
  ]),
  template('hiring', 'Hiring', 'Launch', plain('#1d4d3a'), [
    say('We’re looking\nfor one designer', 72, 62, 132, '#f2f7e9'),
    block(74, 494, 196, 70, '#d9f26b', { name: 'Label', radius: 35 }),
    small('Remote', 172, 508, '#16382b', { align: 'center', weight: 500 }),
    small('Full time, starting in June', 300, 508, '#a9c9b6'),
  ]),
  template(
    'roadmap',
    'Roadmap',
    'Launch',
    sceneBackdrop('page', '#15161a', '#ffffff', {
      layout: { margin: 7 },
    }),
    [
      say('What comes next', 120, 74, 92, '#15161a'),
      ...plans.flatMap(([when, what, note], i) => {
        const x = 122 + i * 330
        const color = i ? '#9a9da8' : '#2440ff'
        return [
          small(when, x, 236, color, { weight: 500 }),
          say(what, x - 2, 286, 54, i ? '#6f727d' : '#15161a', {
            tracking: -0.045,
          }),
          small(note, x, 482, '#8a8d97', { size: 28, lineHeight: 1.3 }),
        ]
      }),
    ],
  ),
  template('three-days', 'Three days', 'Launch', plain('#2440ff'), [
    text('3 days', 600, 180, 224, {
      font: 'geist-pixel',
      weight: 400,
      tracking: 0,
      lineHeight: 1,
      align: 'center',
      color: '#ffffff',
    }),
    small('until the doors open', 600, 428, '#c3ccff', {
      align: 'center',
      size: 38,
    }),
  ]),
  template('talk', 'Talk', 'Launch', wall('violet-prism'), [
    small('Main stage, 11:20', 76, 70, '#c9b6e6'),
    say('Designing for\nslow networks', 72, 246, 116, '#ffffff'),
    small('Amara Lindqvist', 77, 524, '#ffffff', { weight: 500 }),
  ]),
]
