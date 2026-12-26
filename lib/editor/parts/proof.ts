import {
  box,
  face,
  family,
  icon,
  type Part,
  row,
  surface,
  title,
  words,
} from './kit'

const amber = '#ffb020'

const stars = (x: number, y: number, size: number) =>
  Array.from({ length: 5 }, (_, i) =>
    icon('star', x + i * size * 1.18, y, size, amber),
  )

export const proofParts: Part[] = [
  {
    id: 'stat',
    name: 'Big number',
    group: 'Proof',
    build: ({ ink, quiet, accent }) => [
      title('98%', 0, 0, 220, ink, { tracking: -0.065, lineHeight: 0.95 }),
      box(4, 226, 96, 8, accent, { radius: 4, name: 'Rule' }),
      words(
        'of links get a second look\nwith a preview image',
        4,
        258,
        32,
        quiet,
      ),
    ],
  },
  {
    id: 'stats',
    name: 'Three numbers',
    group: 'Proof',
    build: ({ ink, quiet }) =>
      [
        ['12k', 'stars'],
        ['48', 'templates'],
        ['0', 'sign-ups'],
      ].flatMap(([value, label], i) => [
        ...(i
          ? [
              box(i * 250 - 34, 12, 2, 132, quiet, {
                radius: 0,
                opacity: 40,
                name: 'Rule',
              }),
            ]
          : []),
        title(value, i * 250, 0, 96, ink),
        words(label, i * 250 + 3, 108, 30, quiet),
      ]),
  },
  {
    id: 'rating',
    name: 'Rating',
    group: 'Proof',
    build: ({ ink, quiet }) => [
      ...stars(24, 24, 48),
      row('4.9', 316, 25, 44, ink, { font: 'host', weight: 600 }),
      row('from 2,310 reviews', 0, 84, 28, quiet),
    ],
  },
  {
    id: 'faces',
    name: 'Faces',
    group: 'Proof',
    build: ({ ink, quiet, accent, card }) => {
      const people = ['AK', 'LM', 'JO', 'SP', 'RV']
      const colors = family(accent)
      return [
        ...people.flatMap((initials, i) =>
          face(initials, 44 + i * 70, 44, 88, colors[i], {
            stroke: card,
            strokeWidth: 6,
          }),
        ),
        row('Used by 2,400 teams', 404, 28, 34, ink, { weight: 600 }),
        row('and one very patient cat', 404, 66, 26, quiet),
      ]
    },
  },
  {
    id: 'review',
    name: 'Review',
    group: 'Proof',
    build: (theme) => [
      surface(theme, 620, 340),
      ...stars(50, 58, 30),
      title(
        'I stopped opening a design\ntool for this.',
        36,
        92,
        40,
        theme.cardInk,
        { weight: 500, lineHeight: 1.2 },
      ),
      ...face('TB', 70, 274, 68, theme.accent),
      row('Tomás Bravo', 122, 258, 26, theme.cardInk, { weight: 600 }),
      row('Solo developer', 122, 290, 22, theme.cardQuiet),
    ],
  },
]
