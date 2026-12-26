import {
  createDesign,
  createImage,
  createMark,
  createShape,
  createText,
  defaultBackdrop,
  noEffect,
  sceneBackdrop,
} from './create'
import { framedHeight } from './frames'
import { samples } from './samples'
import type {
  Backdrop,
  Design,
  ImageLayer,
  Layer,
  MarkId,
  TextLayer,
} from './types'

export type TemplateGroup = 'Launch' | 'Writing' | 'Portfolio' | 'Docs'

export type Template = {
  id: string
  name: string
  group: TemplateGroup
  design: Design
}

/** Text is placed by its aligned edge and top, then measured when it loads. */
const text = (
  value: string,
  x: number,
  y: number,
  size: number,
  patch: Partial<TextLayer> = {},
) =>
  createText({ text: value, x, y, size, name: value.split('\n')[0], ...patch })

const icon = (
  mark: MarkId,
  x: number,
  y: number,
  size: number,
  color: string,
) =>
  createMark({
    mark,
    x: x + size / 2,
    y: y + size / 2,
    width: size,
    height: size,
    color,
  })

function picture(
  sample: keyof typeof samples,
  x: number,
  y: number,
  width: number,
  patch: Partial<ImageLayer> = {},
) {
  const layer = createImage({ ...samples[sample], x, y, width, ...patch })
  return { ...layer, height: patch.height ?? framedHeight(layer) }
}

const backdrop = (patch: Partial<Backdrop>): Backdrop => ({
  ...defaultBackdrop,
  ...patch,
})

function template(
  id: string,
  name: string,
  group: TemplateGroup,
  look: Backdrop,
  layers: Layer[],
): Template {
  return {
    id,
    name,
    group,
    design: createDesign({ id, name, backdrop: look, layers }),
  }
}

const caption: Partial<TextLayer> = {
  font: 'geist',
  weight: 400,
  tracking: -0.02,
  lineHeight: 1.3,
}

export const templates: Template[] = [
  template(
    'cirrus',
    'Cirrus',
    'Launch',
    sceneBackdrop('clouds', '#2440ff', '#f8f9fb', {
      density: 46,
      seed: 5,
      clear: 'bottom',
    }),
    [
      icon('ring', 76, 408, 74, '#0b0b0d'),
      text('Cirrus', 170, 400, 84, { weight: 600 }),
      text('Weather data, without the fog', 80, 504, 34, {
        ...caption,
        color: '#4a4d5c',
      }),
    ],
  ),
  template(
    'tidewater',
    'Tidewater',
    'Launch',
    backdrop({
      kind: 'gradient',
      gradient: {
        type: 'mesh',
        angle: 135,
        stops: ['#dfe5ff', '#8ea2ff', '#ffd2bd', '#f4f0ff'],
      },
      grain: 14,
    }),
    [
      text('Know what every\nlink is worth', 600, 58, 68, {
        align: 'center',
        weight: 580,
        lineHeight: 1,
      }),
      picture('dashboard', 600, 500, 900, {
        frame: 'glass',
        radius: 16,
        shadow: 46,
      }),
    ],
  ),
  template(
    'summit',
    'Summit',
    'Writing',
    backdrop({
      kind: 'image',
      asset: samples.summit.asset,
      effect: { ...noEffect, kind: 'dither', cell: 3, color: true },
      clear: 'left',
      color: '#15131c',
    }),
    [
      text('Notes from\nthe north\nface', 72, 76, 112, {
        font: 'instrument',
        weight: 400,
        tracking: -0.025,
        lineHeight: 0.94,
        color: '#ffffff',
      }),
      text('A journal of slow travel', 78, 516, 28, {
        ...caption,
        color: '#b9b4cf',
      }),
    ],
  ),
  template(
    'signal',
    'Signal',
    'Docs',
    sceneBackdrop('flow', '#b6f34a', '#0d120b', {
      density: 26,
      seed: 2,
      clear: 'bottom',
    }),
    [
      text('v4.0', 72, 372, 148, {
        font: 'departure',
        weight: 400,
        color: '#b6f34a',
        tracking: -0.06,
        lineHeight: 1,
      }),
      text('Streaming, retries and types', 78, 526, 28, {
        font: 'mono',
        weight: 400,
        color: '#e9f7d2',
        tracking: -0.03,
      }),
    ],
  ),
  template(
    'monolith',
    'Monolith',
    'Portfolio',
    sceneBackdrop('ring', '#f4f4f6', '#09090a', {
      density: 50,
      seed: 1,
      effect: { cell: 3 },
      clear: 'left',
    }),
    [
      text('Monolith', 72, 70, 40, { color: '#ffffff', weight: 560 }),
      text('Objects for\nquiet rooms', 72, 402, 84, {
        color: '#ffffff',
        weight: 520,
        lineHeight: 0.98,
      }),
    ],
  ),
  template(
    'changelog',
    'Changelog',
    'Docs',
    backdrop({
      kind: 'solid',
      color: '#ffffff',
      pattern: 'rails',
      patternOpacity: 14,
    }),
    [
      createShape({
        x: 206,
        y: 128,
        width: 150,
        height: 44,
        radius: 22,
        fill: '#e9ecff',
        name: 'Tag',
      }),
      text('June 2026', 206, 112, 24, {
        ...caption,
        align: 'center',
        weight: 520,
        color: '#2440ff',
      }),
      text('Drafts now sync\nwhile you type', 128, 184, 76, {
        weight: 580,
        lineHeight: 1,
      }),
      text('Offline edits merge by themselves.', 132, 372, 28, {
        ...caption,
        color: '#62626c',
      }),
      picture('code', 868, 560, 600, {
        frame: 'macos',
        frameTheme: 'dark',
        radius: 16,
        shadow: 44,
        rotation: -5,
      }),
    ],
  ),
  template(
    'vermilion',
    'Vermilion',
    'Portfolio',
    sceneBackdrop('sun', '#17171a', '#f5411c', {
      density: 46,
      seed: 1.35,
      effect: { cell: 5, kind: 'halftone' },
    }),
    [
      text('VERMILION', 600, 34, 300, {
        font: 'bebas',
        align: 'center',
        color: '#fff3ea',
        tracking: 0.01,
        lineHeight: 0.95,
      }),
      text('Selected posters, 2019 to 2026', 600, 552, 26, {
        ...caption,
        align: 'center',
        weight: 500,
        color: '#fff3ea',
      }),
    ],
  ),
  template(
    'stroll',
    'Stroll',
    'Launch',
    backdrop({
      kind: 'gradient',
      gradient: { type: 'linear', angle: 160, stops: ['#eef1ff', '#cfd8ff'] },
      pattern: 'dots',
      patternOpacity: 14,
      patternColor: '#2440ff',
      patternSize: 26,
    }),
    [
      icon('spark', 84, 84, 52, '#2440ff'),
      text('Walk more,\ntrack less', 84, 226, 96, {
        weight: 600,
        lineHeight: 0.96,
      }),
      text('A step counter that leaves you alone.', 88, 434, 30, {
        ...caption,
        color: '#4d5378',
      }),
      picture('phone', 926, 440, 300, {
        frame: 'phone',
        shadow: 50,
        rotation: 6,
        tiltY: -10,
      }),
    ],
  ),
  template(
    'essay',
    'Essay',
    'Writing',
    backdrop({ kind: 'solid', color: '#f1f0f6' }),
    [
      picture('ring', 890, 315, 500, {
        height: 510,
        radius: 28,
        shadow: 0,
        effect: {
          ...noEffect,
          kind: 'diffuse',
          cell: 3,
          ink: '#3a1fb8',
          paper: '#dcd6ff',
        },
      }),
      text('The shape\nof a good\ndefault', 72, 96, 92, {
        font: 'newsreader',
        weight: 440,
        tracking: -0.04,
        lineHeight: 0.98,
        color: '#1d1440',
      }),
      text('Essay, 9 minutes', 76, 506, 28, { ...caption, color: '#6a6391' }),
    ],
  ),
  template(
    'orbital',
    'Orbital',
    'Docs',
    sceneBackdrop('orb', '#8ea2ff', '#0b0c14', {
      density: 40,
      seed: 2,
      effect: { cell: 5, kind: 'ascii' },
    }),
    [
      icon('terminal', 76, 80, 48, '#8ea2ff'),
      text('orbital deploy', 76, 402, 58, {
        font: 'mono',
        weight: 500,
        color: '#ffffff',
        tracking: -0.055,
      }),
      text('Ship to 30 regions from one command', 78, 494, 26, {
        font: 'mono',
        weight: 400,
        color: '#9aa3c9',
        tracking: -0.03,
      }),
    ],
  ),
  template(
    'walkthrough',
    'Walkthrough',
    'Docs',
    backdrop({
      kind: 'gradient',
      gradient: { type: 'linear', angle: 140, stops: ['#ffe2d6', '#ffc3dc'] },
      light: 'window',
      lightOpacity: 16,
    }),
    [
      picture('dashboard', 600, 334, 860, {
        frame: 'safari',
        radius: 18,
        shadow: 48,
      }),
      createShape({
        shape: 'arrow',
        x: 868,
        y: 388,
        width: 132,
        height: 9,
        strokeWidth: 9,
        rotation: -48,
        stroke: '#e8347e',
      }),
      text('Launch day', 806, 428, 54, {
        font: 'caveat',
        weight: 700,
        tracking: 0,
        align: 'center',
        color: '#e8347e',
      }),
    ],
  ),
  template(
    'ridgeline',
    'Ridgeline',
    'Portfolio',
    sceneBackdrop('ridge', '#0b8a4b', '#f3f8f3', {
      density: 52,
      seed: 6,
      clear: 'top',
    }),
    [
      text('Alma Reyes', 76, 56, 76, { weight: 560 }),
      text('Landscape architect, Lisbon', 80, 148, 30, {
        ...caption,
        color: '#34533f',
      }),
    ],
  ),
]

export const templateGroups: TemplateGroup[] = [
  'Launch',
  'Writing',
  'Portfolio',
  'Docs',
]

export const findTemplate = (id: string | null) =>
  templates.find((item) => item.id === id)
