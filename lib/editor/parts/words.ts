import { readableInk } from '../color'
import { box, disc, icon, type Part, row, title, words } from './kit'

export const wordParts: Part[] = [
  {
    id: 'headline',
    name: 'Headline',
    group: 'Words',
    build: ({ ink, quiet }) => [
      title('Ship it on\nFriday', 0, 0, 104, ink),
      words('Tests, previews and rollbacks\nin one place.', 4, 240, 34, quiet),
    ],
  },
  {
    id: 'announcement',
    name: 'Announcement',
    group: 'Words',
    build: ({ ink, accent, onAccent, card, cardInk, cardLine, cardQuiet }) => [
      box(0, 0, 432, 60, card, {
        radius: 30,
        shadow: 18,
        stroke: cardLine,
        strokeWidth: 1.5,
      }),
      box(9, 9, 84, 42, accent, { radius: 21, name: 'Tag' }),
      row('New', 51, 30, 21, onAccent, { align: 'center', weight: 600 }),
      row('Teams can share drafts', 112, 30, 24, cardInk, { weight: 500 }),
      icon('arrow', 396, 30, 18, cardQuiet),
      title('Work on it together', 0, 92, 72, ink),
    ],
  },
  {
    id: 'quote',
    name: 'Quote',
    group: 'Words',
    build: ({ ink, quiet, accent }) => [
      icon('quote', 32, 30, 64, accent),
      title(
        'We cut our release notes\nfrom an hour to a minute.',
        0,
        88,
        58,
        ink,
        {
          lineHeight: 1.14,
          weight: 500,
        },
      ),
      row('Ines Moreau, engineering lead', 2, 262, 28, quiet),
    ],
  },
  {
    id: 'checklist',
    name: 'Checklist',
    group: 'Words',
    build: ({ ink, accent }) =>
      [
        'Runs in the browser',
        'No account needed',
        'Free and open source',
      ].flatMap((line, i) => [
        icon('check', 22, 24 + i * 70, 44, accent),
        row(line, 62, 24 + i * 70, 38, ink, { weight: 500 }),
      ]),
  },
  {
    id: 'steps',
    name: 'Steps',
    group: 'Words',
    build: ({ ink, quiet, accent, onAccent }) => [
      box(40, 38, 600, 4, quiet, { radius: 2, opacity: 35, name: 'Line' }),
      ...['Paste', 'Pick', 'Publish'].flatMap((step, i) => [
        disc(40 + i * 300, 40, 80, accent, { name: 'Step' }),
        row(String(i + 1), 40 + i * 300, 40, 38, onAccent, {
          align: 'center',
          weight: 600,
        }),
        row(step, 40 + i * 300, 122, 34, ink, {
          align: 'center',
          weight: 500,
        }),
      ]),
    ],
  },
  {
    id: 'compare',
    name: 'Before, after',
    group: 'Words',
    build: ({ card, cardInk, cardQuiet, cardLine, accent }) => {
      const on = readableInk(accent)
      const lines = ['14 steps', '3 tools', 'An afternoon']
      const after = ['2 steps', '1 tool', 'A coffee']
      return [
        box(0, 0, 330, 316, card, {
          radius: 28,
          stroke: cardLine,
          strokeWidth: 1.5,
        }),
        box(346, 0, 330, 316, accent, { radius: 28, shadow: 40 }),
        row('Before', 32, 50, 28, cardQuiet),
        row('After', 378, 50, 28, on, { opacity: 75 }),
        ...lines.map((line, i) =>
          row(line, 32, 124 + i * 62, 38, cardInk, { weight: 500 }),
        ),
        ...after.map((line, i) =>
          row(line, 378, 124 + i * 62, 38, on, { weight: 600 }),
        ),
      ]
    },
  },
]
