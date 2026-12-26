import { createScribble, createText } from '../create'
import { penOn } from '../scribbles'
import type { ScribbleId, ScribbleLayer, TextLayer } from '../types'
import type { Part } from './kit'

/** Handwriting, placed by its left edge and top. */
const written = (
  text: string,
  x: number,
  y: number,
  color: string,
  patch: Partial<TextLayer> = {},
) =>
  createText({
    text,
    x,
    y,
    color,
    name: text.replace('\n', ' '),
    font: 'dai-viet',
    weight: 400,
    tracking: -0.04,
    size: 76,
    lineHeight: 0.94,
    rotation: -6,
    ...patch,
  })

/** A drawing placed by its center. */
const drawn = (
  scribble: ScribbleId,
  x: number,
  y: number,
  width: number,
  color: string,
  patch: Partial<ScribbleLayer> = {},
) =>
  createScribble({ scribble, x, y, width, color, strokeWidth: 5.5, ...patch })

/** Short notes in pen. Drag one next to what it talks about. */
export const noteParts: Part[] = [
  {
    id: 'follow-me',
    name: 'Follow me',
    group: 'Notes',
    build: ({ ink }) => [
      written('follow me', 0, 0, penOn(ink)),
      drawn('swoop', 262, 142, 74, penOn(ink), { flip: true, rotation: -6 }),
    ],
  },
  {
    id: 'click-here',
    name: 'Click here',
    group: 'Notes',
    build: ({ ink }) => [
      drawn('swoop', 34, 0, 74, penOn(ink), { rotation: 84 }),
      written('click here', 70, 52, penOn(ink)),
    ],
  },
  {
    id: 'look-at-this',
    name: 'Look at this',
    group: 'Notes',
    build: ({ ink }) => [
      written('look at\nthis', 0, 0, penOn(ink)),
      drawn('loop', 330, 110, 190, penOn(ink)),
    ],
  },
  {
    id: 'brand-new',
    name: 'New',
    group: 'Notes',
    build: ({ ink, accent }) => [
      written('new!', 0, 0, penOn(ink), { size: 128 }),
      drawn('burst', 318, -8, 68, accent),
    ],
  },
  {
    id: 'its-free',
    name: 'Free',
    group: 'Notes',
    build: ({ ink, accent }) => [
      written("it's free", 0, 0, penOn(ink), { size: 104 }),
      drawn('double', 160, 128, 290, accent, { rotation: -6 }),
    ],
  },
  {
    id: 'this-one',
    name: 'This one',
    group: 'Notes',
    build: ({ ink, accent }) => [
      written('this one', 0, 0, penOn(ink), { size: 96, rotation: -4 }),
      drawn('circle', 172, 48, 456, accent, { height: 176, rotation: -4 }),
    ],
  },
  {
    id: 'start-here',
    name: 'Start here',
    group: 'Notes',
    build: ({ ink }) => [
      drawn('hook', 74, 86, 128, penOn(ink)),
      written('start here', 0, -40, penOn(ink)),
    ],
  },
  {
    id: 'made-by-hand',
    name: 'Made by hand',
    group: 'Notes',
    build: ({ ink, accent }) => [
      written('made by\nhand', 0, 0, penOn(ink), { size: 88 }),
      drawn('heart', 284, 122, 62, accent, { rotation: 8 }),
    ],
  },
]
