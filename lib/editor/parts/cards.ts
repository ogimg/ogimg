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

/** Every letter of the mono face is this wide, in shares of its size. */
const advance = 0.6
type Token = [text: string, color: string]

/** One line of code, colored word by word. */
function codeLine(
  tokens: Token[],
  x: number,
  middle: number,
  size: number,
  indent: number,
) {
  // Two characters in from the edge for every level of nesting.
  let column = indent * 2
  return tokens.map(([text, color]) => {
    const layer = row(text, x + column * advance * size, middle, size, color, {
      font: 'mono',
      tracking: 0,
    })
    column += text.length + 1
    return layer
  })
}

const toggle = ({ accent, cardLine }: Theme, y: number, on: boolean) => [
  box(484, y - 22, 78, 44, on ? accent : cardLine, {
    radius: 22,
    name: 'Switch',
  }),
  disc(on ? 540 : 506, y, 34, '#ffffff', { shadow: 12, name: 'Knob' }),
]

const bubble = (
  text: string,
  x: number,
  y: number,
  width: number,
  fill: string,
  color: string,
) => [
  box(x, y, width, 76, fill, { radius: 32, shadow: 22, name: 'Bubble' }),
  row(text, x + 32, y + 38, 29, color),
]

export const cardParts: Part[] = [
  {
    id: 'code',
    name: 'Code',
    group: 'Cards',
    build: () => {
      const plain = '#e9e9ef'
      const quiet = '#7c7c88'
      const pink = '#ff8ab3'
      const blue = '#9dacff'
      const amber = '#ffc27a'
      const lines: Token[][] = [
        [
          ['import', pink],
          ['{ ship }', plain],
          ['from', pink],
          ["'./launch'", blue],
        ],
        [],
        [
          ['await', pink],
          ['ship({', plain],
        ],
        [
          ['image:', plain],
          ["'/og.png',", blue],
        ],
        [
          ['size:', plain],
          ['[1200, 630],', amber],
        ],
        [['})', plain]],
      ]
      return [
        box(0, 0, 680, 390, '#131317', {
          radius: 28,
          shadow: 56,
          stroke: '#2b2b32',
          strokeWidth: 1.5,
          name: 'Card',
        }),
        icon('code', 48, 44, 24, quiet),
        row('launch.ts', 76, 44, 23, quiet),
        box(0, 84, 680, 1.5, '#2b2b32', { radius: 0, name: 'Rule' }),
        ...lines.flatMap((line, i) =>
          codeLine(line, 36, 126 + i * 45, 27, i === 3 || i === 4 ? 1 : 0),
        ),
      ]
    },
  },
  {
    id: 'notice',
    name: 'Notification',
    group: 'Cards',
    build: (theme) => [
      surface(theme, 640, 148, { radius: 34 }),
      box(26, 26, 96, 96, theme.accent, { radius: 26, name: 'App' }),
      icon('bell', 74, 74, 48, theme.onAccent),
      row('Deploy finished', 146, 52, 31, theme.cardInk, { weight: 600 }),
      row('now', 608, 52, 24, theme.cardQuiet, { align: 'right' }),
      row('Production is up to date.', 146, 96, 28, theme.cardQuiet),
    ],
  },
  {
    id: 'post',
    name: 'Post',
    group: 'Cards',
    build: (theme) => [
      surface(theme, 640, 372),
      ...face('NR', 74, 78, 76, theme.accent),
      row('Nadia Rahimi', 130, 60, 29, theme.cardInk, { weight: 600 }),
      row('@nadia', 130, 96, 24, theme.cardQuiet),
      words(
        'Small thing I made this weekend:\nevery link I share now looks like\nsomeone cared about it.',
        36,
        142,
        33,
        theme.cardInk,
        { lineHeight: 1.36 },
      ),
      icon('heart', 50, 322, 28, '#ff4d6d'),
      row('1,204', 74, 322, 25, theme.cardQuiet),
      icon('chat', 184, 322, 28, theme.cardQuiet),
      row('86', 208, 322, 25, theme.cardQuiet),
    ],
  },
  {
    id: 'price',
    name: 'Price',
    group: 'Cards',
    build: (theme) => [
      surface(theme, 440, 520),
      row('Studio', 36, 58, 30, theme.cardQuiet, { weight: 500 }),
      title('$12', 34, 88, 92, theme.cardInk),
      row('a month', 216, 152, 26, theme.cardQuiet),
      box(36, 210, 368, 1.5, theme.cardLine, { radius: 0, name: 'Rule' }),
      ...['Unlimited designs', 'Team library', 'Custom fonts'].flatMap(
        (line, i) => [
          icon('tick', 50, 256 + i * 50, 26, theme.accent),
          row(line, 78, 256 + i * 50, 27, theme.cardInk),
        ],
      ),
      box(24, 420, 392, 76, theme.accent, { radius: 20, name: 'Button' }),
      row('Choose Studio', 220, 458, 28, theme.onAccent, {
        align: 'center',
        weight: 600,
      }),
    ],
  },
  {
    id: 'chart',
    name: 'Chart',
    group: 'Cards',
    build: (theme) => {
      const bars = [38, 52, 46, 68, 60, 84, 100]
      return [
        surface(theme, 600, 400),
        row('Clicks this week', 36, 56, 27, theme.cardQuiet),
        title('8,214', 34, 80, 62, theme.cardInk),
        box(428, 34, 138, 48, theme.cardTile, { radius: 24, name: 'Change' }),
        row('+24%', 497, 58, 25, '#12a05c', { align: 'center', weight: 600 }),
        ...bars.map((share, i) => {
          const tall = share * 1.7
          return box(
            36 + i * 77,
            366 - tall,
            64,
            tall,
            i === bars.length - 1 ? theme.accent : theme.cardLine,
            { radius: 14, name: 'Bar' },
          )
        }),
      ]
    },
  },
  {
    id: 'settings',
    name: 'Switches',
    group: 'Cards',
    build: (theme) => [
      surface(theme, 600, 306),
      ...(
        [
          ['Preview images', true],
          ['Dark mode', true],
          ['Tracking', false],
        ] as const
      ).flatMap(([label, on], i) => [
        ...(i
          ? [
              box(36, 18 + i * 90, 528, 1.5, theme.cardLine, {
                radius: 0,
                name: 'Rule',
              }),
            ]
          : []),
        row(label, 36, 63 + i * 90, 31, theme.cardInk, { weight: 500 }),
        ...toggle(theme, 63 + i * 90, on),
      ]),
    ],
  },
  {
    id: 'release',
    name: 'Release',
    group: 'Cards',
    build: (theme) => [
      surface(theme, 620, 356),
      box(36, 36, 124, 50, theme.accent, { radius: 15, name: 'Tag' }),
      row('v3.0', 98, 61, 27, theme.onAccent, {
        font: 'mono',
        align: 'center',
        weight: 500,
      }),
      row('March 4', 584, 61, 25, theme.cardQuiet, { align: 'right' }),
      title('Faster, and quieter', 35, 110, 46, theme.cardInk),
      ...['Builds in half the time', 'Logs you can search'].flatMap(
        (line, i) => [
          icon('plus', 48, 214 + i * 52, 22, theme.accent),
          row(line, 74, 214 + i * 52, 28, theme.cardInk),
        ],
      ),
      row('and 41 small fixes', 74, 316, 25, theme.cardQuiet),
    ],
  },
  {
    id: 'chat',
    name: 'Conversation',
    group: 'Cards',
    build: ({ accent, onAccent, card, cardInk }) => [
      ...bubble('Is the new page live?', 0, 0, 340, card, cardInk),
      ...bubble('Since this morning', 226, 92, 316, accent, onAccent),
      ...bubble('It looks great', 0, 184, 250, card, cardInk),
    ],
  },
]
