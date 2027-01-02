import { luminance } from '../color'
import { branches, contributions, diff, state, tones } from '../github'
import {
  box,
  disc,
  face,
  icon,
  type Part,
  row,
  surface,
  type Theme,
  title,
  words,
} from './kit'

/** Light words need the dark set of colors. */
const toneOf = (ink: string) =>
  luminance(ink) > 0.5 ? tones.dark : tones.light

const commits = [
  ['Round the corners a little', 'a1f9c03'],
  ['Remember the last size', '7be20d4'],
  ['Fix the button nobody pressed', '03c5e1b'],
] as const

const rule = ({ cardLine }: Theme, y: number, width: number) =>
  box(36, y, width - 72, 1.5, cardLine, { radius: 0, name: 'Rule' })

/** Pieces of a pull request, a repository and a year of work. */
export const githubParts: Part[] = [
  {
    id: 'diff',
    name: 'Lines changed',
    group: 'GitHub',
    build: ({ ink }) => diff(0, 40, 60, toneOf(ink)).layers,
  },
  {
    id: 'branches',
    name: 'Branches',
    group: 'GitHub',
    build: ({ ink }) => branches(0, 40, 44, toneOf(ink)).layers,
  },
  {
    id: 'pull-bar',
    name: 'Branches and lines',
    group: 'GitHub',
    build: ({ ink }) => {
      const tone = toneOf(ink)
      const from = branches(0, 40, 32, tone)
      return [...from.layers, ...diff(from.width + 30, 40, 34, tone).layers]
    },
  },
  {
    id: 'pull-request',
    name: 'Pull request',
    group: 'GitHub',
    build: (theme) => {
      const tone = toneOf(theme.cardInk)
      return [
        surface(theme, 680, 316),
        ...state('Open', 'pull', 36, 66, 25, tone.added, 136),
        row('#128', 644, 66, 26, theme.cardQuiet, { align: 'right' }),
        title('Bring the editor to phones', 35, 112, 46, theme.cardInk, {
          weight: 560,
        }),
        rule(theme, 200, 680),
        ...branches(36, 258, 24, tone, 'main', 'phones').layers,
        ...diff(644, 258, 27, tone, 'right').layers,
      ]
    },
  },
  {
    id: 'merged',
    name: 'Merged',
    group: 'GitHub',
    build: ({ ink }) =>
      state('Merged', 'merge', 0, 60, 52, toneOf(ink).merged, 332),
  },
  {
    id: 'contributions',
    name: 'Contributions',
    group: 'GitHub',
    build: ({ ink, quiet }) => [
      row('A year of small steps', 0, 18, 28, ink, { weight: 500 }),
      row('last 16 weeks', 634, 18, 25, quiet, { align: 'right' }),
      ...contributions(0, 56, 16, 32, toneOf(ink)),
    ],
  },
  {
    id: 'repository',
    name: 'Repository',
    group: 'GitHub',
    build: (theme) => [
      surface(theme, 640, 286),
      icon('github', 62, 68, 46, theme.cardInk),
      row('you / your-project', 100, 68, 34, theme.cardInk, { weight: 600 }),
      words(
        'Say in one line what it does\nand who it is for.',
        36,
        118,
        28,
        theme.cardQuiet,
      ),
      disc(48, 236, 20, theme.accent, { name: 'Language' }),
      row('TypeScript', 68, 236, 25, theme.cardInk),
      icon('star', 254, 236, 25, '#e3a008'),
      row('2.4k', 276, 236, 25, theme.cardInk),
      icon('fork', 376, 236, 24, theme.cardQuiet),
      row('118', 398, 236, 25, theme.cardInk),
    ],
  },
  {
    id: 'star-button',
    name: 'Star button',
    group: 'GitHub',
    build: (theme) => [
      box(0, 0, 318, 84, theme.card, {
        radius: 24,
        shadow: 26,
        stroke: theme.cardLine,
        strokeWidth: 2,
        name: 'Button',
      }),
      icon('star', 48, 42, 34, '#e3a008'),
      row('Star', 78, 42, 32, theme.cardInk, { weight: 500 }),
      box(176, 0, 2, 84, theme.cardLine, { radius: 0, name: 'Rule' }),
      row('2.4k', 248, 42, 32, theme.cardInk, { align: 'center' }),
    ],
  },
  {
    id: 'commits',
    name: 'Commits',
    group: 'GitHub',
    build: (theme) => [
      surface(theme, 680, 296),
      box(57, 60, 2, 176, theme.cardLine, { radius: 0, name: 'Line' }),
      ...commits.flatMap(([what, hash], i) => [
        disc(58, 60 + i * 88, 20, theme.card, {
          name: 'Commit',
          stroke: theme.accent,
          strokeWidth: 5,
        }),
        row(what, 92, 60 + i * 88, 28, theme.cardInk, { weight: 500 }),
        row(hash, 644, 60 + i * 88, 23, theme.cardQuiet, {
          font: 'mono',
          tracking: 0,
          align: 'right',
        }),
      ]),
    ],
  },
  {
    id: 'contributors',
    name: 'Contributors',
    group: 'GitHub',
    build: ({ ink, quiet, accent, card }) => [
      ...['M', 'A', 'K', 'J'].flatMap((initial, i) =>
        face(
          initial,
          42 + i * 68,
          42,
          84,
          [accent, '#0fa37f', '#ff7a1a', '#b04ae8'][i],
          { stroke: card, strokeWidth: 6 },
        ),
      ),
      row('and 38 more', 314, 28, 33, ink, { weight: 600 }),
      row('people who sent a fix', 314, 66, 26, quiet),
    ],
  },
]
