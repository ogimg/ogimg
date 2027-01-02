import type { MarkId } from '../types'
import {
  box,
  disc,
  icon,
  type Part,
  row,
  surface,
  type Theme,
  tile,
  title,
  words,
} from './kit'

const rule = ({ cardLine }: Theme, y: number, width: number) =>
  box(36, y, width - 72, 1.5, cardLine, { radius: 0, name: 'Rule' })

const plans = [
  ['Now', 'Templates', true],
  ['Next', 'Teams', false],
  ['Later', 'An API', false],
] as const

const features: [MarkId, string, string][] = [
  ['bolt', 'Fast', 'Ready in a second'],
  ['globe', 'Anywhere', 'Runs in the browser'],
  ['heart', 'Free', 'For as long as we live'],
]

/** What builders need around a launch, from the waitlist to the first hire. */
export const launchParts: Part[] = [
  {
    id: 'waitlist',
    name: 'Waitlist',
    group: 'Launch',
    build: (theme) => [
      box(0, 0, 620, 96, theme.card, {
        radius: 48,
        shadow: 34,
        stroke: theme.cardLine,
        strokeWidth: 1.5,
        name: 'Field',
      }),
      row('you@work.com', 42, 48, 31, theme.cardQuiet),
      box(390, 12, 218, 72, theme.accent, { radius: 36, name: 'Button' }),
      row('Join waitlist', 499, 48, 28, theme.onAccent, {
        align: 'center',
        weight: 600,
      }),
    ],
  },
  {
    id: 'event',
    name: 'Event',
    group: 'Launch',
    build: (theme) => [
      surface(theme, 620, 196),
      box(32, 32, 132, 132, theme.cardTile, { radius: 30, name: 'Date' }),
      row('May', 98, 62, 26, theme.accent, { align: 'center', weight: 600 }),
      row('14', 98, 112, 60, theme.cardInk, {
        align: 'center',
        weight: 600,
        tracking: -0.05,
      }),
      row('Launch party', 196, 76, 38, theme.cardInk, {
        weight: 600,
        tracking: -0.03,
      }),
      row('Thursday, 18:30, Lisbon', 196, 126, 28, theme.cardQuiet),
    ],
  },
  {
    id: 'countdown',
    name: 'Countdown',
    group: 'Launch',
    build: (theme) =>
      (
        [
          ['03', 'days'],
          ['12', 'hours'],
          ['45', 'minutes'],
        ] as const
      ).flatMap(([value, unit], i) => [
        box(i * 190, 0, 172, 172, theme.card, {
          radius: 40,
          shadow: 30,
          stroke: theme.cardLine,
          strokeWidth: 1.5,
          name: 'Card',
        }),
        row(value, i * 190 + 86, 86, 92, theme.cardInk, {
          align: 'center',
          weight: 500,
          tracking: -0.05,
        }),
        row(unit, i * 190 + 86, 206, 28, theme.quiet, { align: 'center' }),
      ]),
  },
  {
    id: 'roadmap',
    name: 'Roadmap',
    group: 'Launch',
    build: ({ ink, quiet, accent }) => [
      box(10, 9, 560, 2, quiet, { radius: 0, opacity: 30, name: 'Line' }),
      ...plans.flatMap(([when, what, now], i) => [
        disc(10 + i * 250, 10, 22, now ? accent : quiet, { name: when }),
        row(when, i * 250, 56, 28, now ? accent : quiet, { weight: 500 }),
        row(what, i * 250, 100, 36, now ? ink : quiet, {
          weight: 600,
          tracking: -0.03,
        }),
      ]),
    ],
  },
  {
    id: 'features',
    name: 'Features',
    group: 'Launch',
    build: (theme) =>
      features.flatMap(([mark, name, what], i) => [
        tile(theme, 0, i * 112, 84, 84, 24),
        icon(mark, 42, 42 + i * 112, 38, theme.accent),
        row(name, 112, 24 + i * 112, 33, theme.ink, { weight: 600 }),
        row(what, 112, 64 + i * 112, 27, theme.quiet),
      ]),
  },
  {
    id: 'job',
    name: 'Open role',
    group: 'Launch',
    build: (theme) => [
      surface(theme, 640, 148),
      row('Product designer', 36, 54, 33, theme.cardInk, { weight: 600 }),
      row('Remote, full time', 36, 98, 27, theme.cardQuiet),
      box(478, 40, 132, 68, theme.accent, { radius: 34, name: 'Button' }),
      row('Apply', 544, 74, 28, theme.onAccent, {
        align: 'center',
        weight: 600,
      }),
    ],
  },
  {
    id: 'faq',
    name: 'Questions',
    group: 'Launch',
    build: (theme) => [
      surface(theme, 640, 334),
      row('Is it really free?', 36, 60, 32, theme.cardInk, { weight: 600 }),
      icon('plus', 590, 60, 24, theme.accent),
      words(
        'Yes. Every size, every font and\nevery export.',
        36,
        92,
        28,
        theme.cardQuiet,
      ),
      rule(theme, 188, 640),
      row('Do I need an account?', 36, 228, 32, theme.cardInk, { weight: 600 }),
      icon('plus', 590, 228, 24, theme.cardQuiet),
      row('Can I use my own font?', 36, 288, 32, theme.cardInk, {
        weight: 600,
      }),
      icon('plus', 590, 288, 24, theme.cardQuiet),
    ],
  },
  {
    id: 'revenue',
    name: 'Milestone',
    group: 'Launch',
    build: ({ ink, quiet, accent, cardLine }) => [
      title('812', 0, 0, 120, ink, {
        font: 'geist',
        weight: 500,
        tracking: -0.06,
        lineHeight: 1,
      }),
      row('of 1,000 customers', 222, 84, 32, quiet),
      box(4, 148, 560, 16, cardLine, { radius: 8, name: 'Track' }),
      box(4, 148, 455, 16, accent, { radius: 8, name: 'Progress' }),
    ],
  },
]
