import { noEffect } from '../create'
import type { MarkId, TextLayer } from '../types'
import {
  artwork,
  backdrop,
  caption,
  icon,
  picture,
  type Template,
  template,
  text,
} from './kit'

const dark = '#101116'

export const title = (
  value: string,
  x: number,
  y: number,
  size: number,
  patch: Partial<TextLayer> = {},
) =>
  text(value, x, y, size, {
    font: 'inter',
    weight: 600,
    tracking: -0.052,
    color: dark,
    ...patch,
  })

export const line = (
  value: string,
  x: number,
  y: number,
  patch: Partial<TextLayer> = {},
) =>
  text(value, x, y, 32, {
    font: 'inter',
    weight: 400,
    tracking: -0.025,
    lineHeight: 1.3,
    color: dark,
    opacity: 80,
    ...patch,
  })

const footer = (value: string, color: string) =>
  text(value, 84, 540, 25, {
    font: 'inter',
    weight: 500,
    tracking: -0.025,
    color,
  })

const mark = (id: MarkId, x: number, y: number, size: number, color = dark) =>
  icon(id, x, y, size, color)

/** The first ogimg templates, rebuilt from layers you can take apart. */
export const originals: Template[] = [
  template(
    'worth-clicking',
    'Worth clicking',
    'Launch',
    backdrop({ kind: 'solid', color: '#f8f9fb', effect: noEffect }),
    [
      picture('printedO', 960, 316, 576, {
        name: 'Printed O',
        effect: {
          kind: 'dither',
          cell: 4,
          ink: '#2440ff',
          paper: '',
          color: false,
        },
      }),
      icon('ogimg', 74, 70, 60, '#0b0b0d'),
      text('ogimg', 152.5, 74.5, 50, { weight: 560 }),
      text('Open Graph\nimages worth\nclicking', 70, 224, 91, {
        weight: 560,
        lineHeight: 0.98,
      }),
      text('Free, open source, in your browser', 76, 523, 28, {
        ...caption,
        tracking: -0.012,
        color: '#55576a',
      }),
    ],
  ),
  template(
    'altitude',
    'Altitude',
    'Art',
    artwork('alpine', '#244df3', '#fdfcf8'),
    [
      mark('peak', 84, 114, 82),
      title('Altitude', 183, 107.5, 86),
      line('A new perspective on design.', 84, 213),
    ],
  ),
  template('orbit', 'Orbit', 'Art', artwork('orbit', '#f8faff', '#101014'), [
    mark('orbit', 84, 246.5, 82, '#ffffff'),
    title('Orbit', 183, 236, 90, { font: 'grotesk', color: '#ffffff' }),
    line('Infrastructure for scale.', 84, 347.5, { color: '#ffffff' }),
  ]),
  template('folio', 'Folio', 'Art', artwork('wave', '#2754f5', '#faf8f4'), [
    mark('bloom', 84, 436, 68),
    title('Alex Morgan', 166, 433.5, 66, { weight: 500 }),
    line('Independent design engineer', 84, 517.5),
  ]),
  template(
    'journal',
    'Journal',
    'Art',
    artwork('mist', '#a399ff', '#fafbff', { grain: 10 }),
    [
      title('The quieter web', 600, 202.5, 126, {
        font: 'instrument',
        weight: 400,
        tracking: -0.02,
        align: 'center',
      }),
      line('An essay by June Chen', 600, 354.5, { align: 'center' }),
    ],
  ),
  template(
    'studio',
    'Studio',
    'Art',
    artwork('blueprint', '#374151', '#ffffff'),
    [
      mark('layers', 350, 246.5, 82),
      title('Studio North', 649.5, 246.5, 72, {
        font: 'grotesk',
        align: 'center',
      }),
      line('Art direction & development', 600, 340, { align: 'center' }),
    ],
  ),
  template('signal', 'Signal', 'Art', artwork('wave', '#b0fa80', '#102119'), [
    title('Signal v2.0', 84, 337, 78, {
      font: 'mono',
      weight: 500,
      color: '#c5fb97',
    }),
    line('Release notes', 84, 435.5, { color: '#c5fb97' }),
    footer('signal.dev', '#c5fb97'),
  ]),
  template(
    'index',
    'Index',
    'Art',
    backdrop({ kind: 'solid', color: '#fa4e2e', effect: noEffect }),
    [
      title('Index®', 84, 186.5, 158, { weight: 700, color: '#261c17' }),
      line('Selected works, 2024–26', 84, 372, { color: '#261c17' }),
      footer('Creative portfolio', '#261c17'),
    ],
  ),
  template(
    'tide',
    'Tide',
    'Art',
    artwork('mist', '#41d5be', '#fafbff', { grain: 10 }),
    [
      mark('orbit', 456, 246.5, 82),
      title('Tide', 649.5, 233, 98, { align: 'center' }),
      line('Make time for deep work.', 600, 352, { align: 'center' }),
    ],
  ),
  template(
    'forma',
    'Forma',
    'Art',
    artwork('prism', '#ff641c', '#fff9f3', { grain: 10 }),
    [
      mark('bloom', 120, 223.5, 90),
      title('Forma', 229, 216.5, 94),
      line('A toolkit for creatives.', 120, 331),
    ],
  ),
]
