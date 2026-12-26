import { createShape, noEffect, sceneBackdrop } from '../create'
import { samples } from '../samples'
import {
  backdrop,
  caption,
  icon,
  picture,
  type Template,
  template,
  text,
} from './kit'

/** The set drawn for the layered editor. */
export const studio: Template[] = [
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
      picture('chart', 600, 446, 720),
    ],
  ),
  template(
    'halo',
    'Halo',
    'Launch',
    backdrop({
      kind: 'gradient',
      gradient: {
        type: 'linear',
        angle: 135,
        stops: ['#ffe9dd', '#ff9a68', '#f5511c'],
      },
      grain: 10,
    }),
    [
      picture('board', 720, 460, 1190, {
        frame: 'glass',
        edge: 18,
        edgeOpacity: 36,
        radius: 30,
        shadow: 40,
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
    'release',
    'Release',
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
      picture('keys', 892, 452, 560),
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
      picture('goal', 914, 330, 480),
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
      picture('toggle', 640, 270, 800),
      createShape({
        shape: 'arrow',
        x: 388,
        y: 500,
        width: 120,
        height: 9,
        strokeWidth: 9,
        rotation: -52,
        stroke: '#e8347e',
      }),
      text('Flip it when you are ready', 330, 536, 56, {
        font: 'caveat',
        weight: 700,
        tracking: 0,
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
  template(
    'frequency',
    'Frequency',
    'Launch',
    backdrop({
      kind: 'gradient',
      gradient: {
        type: 'linear',
        angle: 145,
        stops: ['#ffe0cf', '#ff9d73', '#ff6a3d'],
      },
      grain: 12,
    }),
    [
      text('A podcast\nabout quiet\nmachines', 72, 74, 74, {
        weight: 600,
        lineHeight: 0.98,
        color: '#2a0f05',
      }),
      text('New episodes on Thursdays', 76, 520, 28, {
        ...caption,
        weight: 500,
        color: '#5c220c',
      }),
      picture('player', 830, 372, 700),
    ],
  ),
  template(
    'swatchbook',
    'Swatchbook',
    'Portfolio',
    backdrop({
      kind: 'gradient',
      gradient: {
        type: 'radial',
        angle: 90,
        stops: ['#ffffff', '#eef0fa', '#d3d9f0'],
      },
    }),
    [
      text('Five colors\nfor a slower\nyear', 76, 104, 104, {
        font: 'instrument',
        weight: 400,
        tracking: -0.025,
        lineHeight: 0.96,
        color: '#1f2a44',
      }),
      text('Studio notes, winter', 80, 494, 28, {
        ...caption,
        color: '#5b6688',
      }),
      picture('swatches', 856, 336, 640),
    ],
  ),
]
