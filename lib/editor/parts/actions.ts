import { box, disc, icon, type Part, row, type Theme } from './kit'

/** A key cap: a face on a slightly taller base. */
const key = (theme: Theme, x: number, width: number) => [
  box(x, 6, width, 104, theme.cardLine, {
    radius: 26,
    shadow: 26,
    name: 'Key',
  }),
  box(x, 0, width, 100, theme.card, {
    radius: 26,
    stroke: theme.cardLine,
    strokeWidth: 1.5,
    name: 'Key',
  }),
]

export const actionParts: Part[] = [
  {
    id: 'button',
    name: 'Button',
    group: 'Actions',
    build: ({ accent, onAccent }) => [
      box(0, 0, 306, 92, accent, { radius: 46, shadow: 36, name: 'Button' }),
      row('Get started', 134, 46, 34, onAccent, {
        align: 'center',
        weight: 600,
      }),
      icon('arrow', 256, 46, 24, onAccent),
    ],
  },
  {
    id: 'buttons',
    name: 'Two buttons',
    group: 'Actions',
    build: ({ accent, onAccent, card, cardInk, cardLine }) => [
      box(0, 0, 236, 84, accent, { radius: 24, shadow: 30, name: 'Button' }),
      row('Try it free', 118, 42, 31, onAccent, {
        align: 'center',
        weight: 600,
      }),
      box(252, 0, 236, 84, card, {
        radius: 24,
        stroke: cardLine,
        strokeWidth: 1.5,
        name: 'Button',
      }),
      row('Read docs', 370, 42, 31, cardInk, {
        align: 'center',
        weight: 500,
      }),
    ],
  },
  {
    id: 'link',
    name: 'Link',
    group: 'Actions',
    build: ({ card, cardInk, cardQuiet, cardLine }) => [
      box(0, 0, 344, 76, card, {
        radius: 38,
        shadow: 24,
        stroke: cardLine,
        strokeWidth: 1.5,
        name: 'Link',
      }),
      icon('globe', 42, 38, 28, cardQuiet),
      row('yoursite.com', 72, 38, 30, cardInk, { weight: 500 }),
      icon('arrow', 304, 38, 18, cardQuiet),
    ],
  },
  {
    id: 'install',
    name: 'Install command',
    group: 'Actions',
    build: () => [
      box(0, 0, 580, 92, '#121216', {
        radius: 26,
        shadow: 40,
        stroke: '#2c2c33',
        strokeWidth: 1.5,
        name: 'Command',
      }),
      row('$', 34, 46, 30, '#7c7c88', { font: 'mono' }),
      row('npx create-something', 70, 46, 30, '#f5f5f7', { font: 'mono' }),
      box(508, 20, 52, 52, '#26262c', { radius: 14, name: 'Copy' }),
      icon('copy', 534, 46, 24, '#c9c9d2'),
    ],
  },
  {
    id: 'prompt',
    name: 'Prompt bar',
    group: 'Actions',
    build: ({ accent, onAccent, card, cardInk, cardQuiet, cardLine }) => [
      box(0, 0, 720, 100, card, {
        radius: 50,
        shadow: 44,
        stroke: cardLine,
        strokeWidth: 1.5,
        name: 'Field',
      }),
      icon('spark', 54, 50, 32, accent),
      row('A cover for my travel notes', 90, 50, 32, cardInk),
      box(488, 32, 3, 36, accent, { radius: 1.5, name: 'Caret' }),
      row('↵', 598, 50, 28, cardQuiet, { align: 'center' }),
      disc(668, 50, 72, accent, { name: 'Send' }),
      icon('arrow', 668, 50, 26, onAccent),
    ],
  },
  {
    id: 'keys',
    name: 'Shortcut',
    group: 'Actions',
    build: (theme) => [
      ...key(theme, 0, 110),
      icon('command', 55, 50, 44, theme.cardInk),
      ...key(theme, 126, 110),
      row('K', 181, 50, 46, theme.cardInk, { align: 'center', weight: 500 }),
    ],
  },
  {
    id: 'status',
    name: 'Status',
    group: 'Actions',
    build: ({ card, cardInk, cardLine }) => [
      box(0, 0, 288, 64, card, {
        radius: 32,
        shadow: 18,
        stroke: cardLine,
        strokeWidth: 1.5,
        name: 'Status',
      }),
      disc(36, 32, 26, '#1fb86a', { opacity: 25 }),
      disc(36, 32, 13, '#1fb86a'),
      row('All systems up', 62, 32, 26, cardInk, { weight: 500 }),
    ],
  },
]
