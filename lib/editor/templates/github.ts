import { noEffect, sceneBackdrop } from '../create'
import {
  branches,
  contributions,
  counts,
  diff,
  squares,
  state,
  tones,
} from '../github'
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

const { light, dark } = tones
const night = '#0d1117'

/** Moves a row of layers so that its middle is the middle of the cover. */
const centered = (
  build: (x: number) => { layers: Template['design']['layers']; width: number },
) => build(600 - build(0).width / 2).layers

/** For a pull request, a repository, or the people who made it. */
export const github: Template[] = [
  template('pull-request', 'Pull request', 'Code', plain(night), [
    icon('pull', 72, 68, 52, dark.added),
    small('studio-north/tempo', 146, 73, dark.quiet),
    small('#128', 1128, 73, dark.quiet, { align: 'right' }),
    say('Bring the editor\nto every phone', 72, 196, 118, dark.ink),
    ...branches(74, 536, 30, dark, 'main', 'phones').layers,
    ...diff(1128, 536, 34, dark, 'right').layers,
  ]),
  template('lines-changed', 'Lines changed', 'Code', plain('#ffffff'), [
    ...centered((x) => counts(x, 262, 136, light, '+44,201', '−3,710')),
    ...squares(419, 428, 64, [4, 0], light),
  ]),
  template('into-main', 'Into main', 'Code', plain(night), [
    ...centered((x) => branches(x, 315, 78, dark)),
  ]),
  template('merged', 'Merged', 'Code', plain('#f6f2ff'), [
    ...state('Merged', 'merge', 319, 268, 88, light.merged, 562),
    small('Two years, one branch, no regrets', 600, 418, '#6b5a8c', {
      align: 'center',
      size: 36,
    }),
  ]),
  template('repository', 'Repository', 'Code', plain('#ffffff'), [
    icon('github', 72, 68, 60, light.ink),
    small('studio-north', 152, 77, light.quiet),
    say('tempo', 70, 176, 176, light.ink),
    small('A clock for people who work in the evening', 78, 372, light.quiet, {
      size: 36,
    }),
    block(72, 498, 1056, 2, '#e6eaee', { name: 'Rule', radius: 0 }),
    block(76, 534, 22, 22, '#3178c6', { name: 'Language', radius: 11 }),
    small('TypeScript', 112, 524, light.ink),
    icon('star', 336, 530, 30, '#e3a008'),
    small('2.4k', 378, 524, light.ink),
    icon('fork', 500, 530, 29, light.quiet),
    small('118', 542, 524, light.ink),
    small('MIT', 1128, 524, light.quiet, { align: 'right' }),
  ]),
  template('small-commits', 'Small commits', 'Code', plain(night), [
    say('A year of small commits', 72, 64, 92, dark.ink),
    ...contributions(74, 246, 24, 35.6, dark),
  ]),
  template('first-issue', 'First issue', 'Code', plain('#ffffff'), [
    block(72, 72, 356, 72, '#ece6ff', { name: 'Label', radius: 36 }),
    text('good first issue', 250, 86, 34, {
      ...caption,
      weight: 500,
      align: 'center',
      color: '#5f35c4',
    }),
    say('Start here.\nWe’ll help.', 68, 318, 138, light.ink, {
      lineHeight: 0.98,
    }),
  ]),
  template(
    'commit-message',
    'Commit message',
    'Code',
    sceneBackdrop('sections', '#1f2328', '#ffffff'),
    [
      text('fix: the button\nnobody pressed', 600, 208, 78, {
        font: 'mono',
        weight: 500,
        tracking: -0.05,
        lineHeight: 1.16,
        align: 'center',
        color: light.ink,
      }),
      text('a1f9c03', 600, 424, 32, {
        font: 'mono',
        weight: 400,
        tracking: -0.02,
        align: 'center',
        color: light.quiet,
      }),
    ],
  ),
  template('in-the-open', 'In the open', 'Code', wall('beach-dunes'), [
    icon('github', 568, 44, 64, '#ffffff'),
    text('Built in the open', 600, 128, 100, {
      font: 'pasture',
      weight: 400,
      tracking: 0,
      lineHeight: 1,
      align: 'center',
      color: '#ffffff',
    }),
  ]),
]
