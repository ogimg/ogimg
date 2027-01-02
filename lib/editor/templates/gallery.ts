import { createScribble, createShape, noEffect, sceneBackdrop } from '../create'
import {
  backdrop,
  block,
  caption,
  icon,
  type Template,
  template,
  text,
} from './kit'

const solid = (color: string) =>
  backdrop({ kind: 'solid', color, effect: noEffect })

const disc = (x: number, y: number, size: number, fill: string) =>
  createShape({
    shape: 'ellipse',
    x,
    y,
    width: size,
    height: size,
    fill,
    name: 'Circle',
  })

/** One bar on the plan, with its name. */
const bar = (
  label: string,
  x: number,
  y: number,
  width: number,
  fill: string,
  color: string,
) => [
  block(x, y, width, 64, fill, { radius: 18, name: label }),
  text(label, x + 24, y + 17, 25, { ...caption, weight: 500, color }),
]

/** One strong idea each: a word, a light, a shape or a line of pen. */
export const gallery: Template[] = [
  template('fathom', 'Fathom', 'Launch', solid('#d2ff3a'), [
    text('fathom', -26, 226, 420, {
      font: 'bricolage',
      weight: 800,
      tracking: -0.075,
      lineHeight: 1,
      color: '#0f1307',
    }),
    text('Maps of the\ndeep sea floor', 64, 58, 44, {
      font: 'bricolage',
      weight: 600,
      tracking: -0.03,
      lineHeight: 1.08,
      color: '#0f1307',
    }),
  ]),
  template(
    'tracer',
    'Tracer',
    'Launch',
    backdrop({ kind: 'wallpaper', wallpaper: 'ember-fault' }),
    [
      icon('bolt', 945, 505, 49, '#ff572d'),
      text('Tracer', 1004, 503, 44, { weight: 600, color: '#ffffff' }),
      text('Logs that\nanswer back', 72, 81, 114, {
        weight: 500,
        tracking: -0.055,
        lineHeight: 0.98,
        color: '#fffaf6',
      }),
    ],
  ),
  template(
    'penumbra',
    'Penumbra',
    'Writing',
    backdrop({ kind: 'wallpaper', wallpaper: 'moon-tide' }),
    [
      text('Listening\nin the dark', 64, 330, 134, {
        font: 'instrument',
        weight: 400,
        tracking: -0.03,
        lineHeight: 0.92,
        color: '#f4f6ff',
      }),
    ],
  ),
  template(
    'nightshift',
    'Night shift',
    'Launch',
    sceneBackdrop('orb', '#ff4a1c', '#f4ebda', {
      seed: 2.4,
      zoom: 160,
      density: 48,
      clear: 'left',
      effect: { cell: 7 },
    }),
    [
      text('Night shift\nradio', 64, 60, 96, {
        font: 'departure',
        weight: 400,
        tracking: -0.04,
        lineHeight: 1,
        color: '#1a0d06',
      }),
      text('Fridays, 11 pm till late', 66, 530, 32, {
        font: 'departure',
        weight: 400,
        tracking: 0,
        color: '#1a0d06',
      }),
    ],
  ),
  template(
    'quiet',
    'Quiet room',
    'Writing',
    sceneBackdrop('page', '#1c1b18', '#fcfbf8'),
    [
      text('The shape of\na quiet room', 120, 128, 132, {
        font: 'instrument',
        weight: 400,
        tracking: -0.03,
        lineHeight: 0.98,
        color: '#1c1b18',
      }),
      text('An essay about empty space', 124, 498, 32, {
        ...caption,
        color: '#1c1b18',
      }),
      text('8 min', 1076, 498, 32, {
        ...caption,
        align: 'right',
        color: '#8d8a82',
      }),
    ],
  ),
  template('oneline', 'One line', 'Launch', solid('#ececf0'), [
    text('Plans that fit\non one line', 64, 60, 88, {
      weight: 600,
      lineHeight: 1,
    }),
    block(64, 300, 1240, 460, '#ffffff', {
      radius: 34,
      shadow: 46,
      name: 'Plan',
    }),
    ...bar('Research', 104, 344, 300, '#dfe3ff', '#1b2f9e'),
    ...bar('Design', 330, 428, 380, '#2440ff', '#ffffff'),
    ...bar('Build', 560, 512, 470, '#ff6a3d', '#2b0b00'),
    ...bar('Launch', 930, 344, 330, '#c9f558', '#1e2b00'),
    block(806, 300, 3, 330, '#0b0b0d', { name: 'Today' }),
  ]),
  template('fewer', 'Fewer meetings', 'Launch', solid('#fffdf7'), [
    text('Fewer meetings.\nMore done.', 70, 168, 146, {
      weight: 600,
      tracking: -0.055,
      lineHeight: 1,
    }),
    createScribble({
      scribble: 'double',
      x: 392,
      y: 476,
      width: 640,
      height: 76,
      strokeWidth: 11,
      color: '#f5411c',
    }),
    text('yes please!', 790, 410, 74, {
      font: 'dai-viet',
      weight: 400,
      tracking: -0.04,
      rotation: -7,
      color: '#f5411c',
    }),
  ]),
  template(
    'basso',
    'Basso',
    'Launch',
    backdrop({ kind: 'wallpaper', wallpaper: 'violet-fan' }),
    [
      text('Basso', 69, 64, 126, {
        font: 'syne',
        weight: 800,
        tracking: -0.05,
        color: '#fcf6ff',
      }),
      text('A synth for low notes', 78, 209, 36, {
        ...caption,
        color: '#e1c9fd',
      }),
    ],
  ),
  template(
    'molten',
    'Molten',
    'Portfolio',
    backdrop({ kind: 'wallpaper', wallpaper: 'mercury-rain' }),
    [
      text('MOLTEN', 477, 158, 238, {
        font: 'anton',
        weight: 400,
        tracking: -0.02,
        lineHeight: 1,
        color: '#f5f4ef',
      }),
      text('Metal type, poured by hand', 484, 420, 36, {
        ...caption,
        color: '#c6c5c2',
      }),
    ],
  ),
  template('lights-out', 'Lights out', 'Launch', solid('#ff5a26'), [
    block(150, 196, 900, 372, '#1a0a04', { radius: 186, name: 'Switch' }),
    disc(864, 382, 312, '#fff4ea'),
    text('Lights out by ten', 600, 62, 74, {
      weight: 600,
      align: 'center',
      color: '#1a0a04',
    }),
  ]),
]
