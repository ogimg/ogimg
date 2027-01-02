import { luminance } from '../color'
import { clearGlass, frostedGlass } from '../glass'
import type { Glass } from '../types'
import { box, disc, icon, type Part, row, type Theme } from './kit'

/** A little whiter under dark ink, so the words keep their contrast. */
const pane = ({ ink }: Theme, glass: Glass = clearGlass): Glass =>
  luminance(ink) > 0.5 ? { ...glass, tint: 8 } : { ...glass, tint: 26 }

export const glassParts: Part[] = [
  {
    id: 'glass-logo',
    name: 'Logo tile',
    group: 'Glass',
    build: (theme) => [
      box(0, 0, 220, 220, '#ffffff', {
        radius: 62,
        glass: pane(theme),
        name: 'Tile',
      }),
      icon('ogimg', 110, 110, 104, theme.ink),
    ],
  },
  {
    id: 'glass-mark',
    name: 'Glass logo',
    group: 'Glass',
    build: () => [
      {
        ...icon('orbit', 130, 130, 260, '#ffffff'),
        glass: { edge: 80, bend: 90, frost: 4, tint: 14 },
      },
    ],
  },
  {
    id: 'glass-pill',
    name: 'Pill',
    group: 'Glass',
    build: (theme) => [
      box(0, 0, 268, 76, '#ffffff', {
        radius: 38,
        glass: pane(theme),
        name: 'Pill',
      }),
      icon('spark', 44, 38, 28, theme.ink),
      row('New in June', 72, 38, 30, theme.ink, { weight: 500 }),
    ],
  },
  {
    id: 'glass-search',
    name: 'Search',
    group: 'Glass',
    build: (theme) => [
      box(0, 0, 560, 92, '#ffffff', {
        radius: 46,
        glass: pane(theme),
        name: 'Search',
      }),
      icon('search', 52, 46, 32, theme.ink),
      row('Where to next?', 88, 46, 34, theme.ink, { weight: 450 }),
      box(478, 14, 64, 64, theme.ink, { radius: 32, name: 'Button' }),
      icon(
        'arrow',
        510,
        46,
        24,
        luminance(theme.ink) > 0.5 ? '#0b0b0d' : '#ffffff',
      ),
    ],
  },
  {
    id: 'glass-dock',
    name: 'Dock',
    group: 'Glass',
    build: (theme) => [
      box(0, 0, 500, 124, '#ffffff', {
        radius: 62,
        glass: pane(theme),
        name: 'Dock',
      }),
      disc(68, 62, 96, theme.ink, { name: 'Selected' }),
      icon(
        'play',
        68,
        62,
        38,
        luminance(theme.ink) > 0.5 ? '#0b0b0d' : '#ffffff',
      ),
      icon('heart', 190, 62, 42, theme.ink),
      icon('search', 310, 62, 42, theme.ink),
      icon('user', 430, 62, 42, theme.ink),
    ],
  },
  {
    id: 'glass-lens',
    name: 'Lens',
    group: 'Glass',
    build: () => [
      disc(140, 140, 280, '#ffffff', {
        glass: { edge: 100, bend: 92, frost: 0, tint: 0 },
        name: 'Lens',
      }),
    ],
  },
  {
    id: 'glass-player',
    name: 'Player',
    group: 'Glass',
    build: (theme) => {
      const quiet = theme.ink
      return [
        box(0, 0, 560, 216, '#ffffff', {
          radius: 48,
          glass: pane(theme, frostedGlass),
          name: 'Card',
        }),
        disc(88, 84, 96, theme.ink, { name: 'Button' }),
        icon(
          'play',
          90,
          84,
          36,
          luminance(theme.ink) > 0.5 ? '#0b0b0d' : '#ffffff',
        ),
        row('Low tide', 160, 66, 36, theme.ink, { weight: 600 }),
        row('Field recordings', 160, 106, 27, quiet, { opacity: 72 }),
        box(40, 164, 480, 8, theme.ink, {
          radius: 4,
          opacity: 28,
          name: 'Track',
        }),
        box(40, 164, 190, 8, theme.ink, { radius: 4, name: 'Played' }),
      ]
    },
  },
  {
    id: 'glass-numbers',
    name: 'Glass number',
    group: 'Glass',
    build: () => [
      {
        ...row('24', 0, 130, 260, '#ffffff', {
          font: 'host',
          weight: 700,
          tracking: -0.05,
        }),
        glass: { edge: 70, bend: 90, frost: 6, tint: 16 },
      },
    ],
  },
]
