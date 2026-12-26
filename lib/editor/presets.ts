import type { Effect, Gradient, SceneId } from './types'

export const gradientPresets: Gradient[] = [
  {
    type: 'mesh',
    angle: 135,
    stops: ['#dfe5ff', '#8ea2ff', '#ffd2bd', '#f4f0ff'],
  },
  {
    type: 'mesh',
    angle: 90,
    stops: ['#ffb199', '#ff5e7a', '#7a3cf0', '#ffd9c7'],
  },
  {
    type: 'mesh',
    angle: 200,
    stops: ['#0b1026', '#2440ff', '#0b0b14', '#7a8dff'],
  },
  {
    type: 'mesh',
    angle: 135,
    stops: ['#d9f7e5', '#7be0b0', '#e9ffd0', '#baf0ff'],
  },
  {
    type: 'mesh',
    angle: 45,
    stops: ['#ffe9a8', '#ffb35c', '#ff7d6b', '#fff3d6'],
  },
  {
    type: 'mesh',
    angle: 300,
    stops: ['#1b0f2e', '#7a3cf0', '#e8347e', '#140a1f'],
  },
  { type: 'linear', angle: 180, stops: ['#dfe9ff', '#ffffff'] },
  { type: 'linear', angle: 180, stops: ['#7fb2ff', '#cfe3ff', '#ffe7d2'] },
  { type: 'linear', angle: 135, stops: ['#ff8a5c', '#e8347e'] },
  { type: 'linear', angle: 160, stops: ['#17171d', '#34343f'] },
  { type: 'radial', angle: 0, stops: ['#3b4bff', '#10123a', '#07070d'] },
  { type: 'radial', angle: 0, stops: ['#ffffff', '#e7e9f4', '#cfd4ea'] },
]

export const solidPresets = [
  '#ffffff',
  '#f1f1f5',
  '#0b0b0d',
  '#15131c',
  '#2440ff',
  '#7a3cf0',
  '#e8347e',
  '#f5411c',
  '#ffc940',
  '#b6f34a',
  '#0b8a4b',
  '#cfe3ff',
]

/** Ink and paper pairs that keep a printed scene legible. */
export const inkPairs: { name: string; ink: string; paper: string }[] = [
  { name: 'Ultramarine', ink: '#2440ff', paper: '#f8f9fb' },
  { name: 'Night', ink: '#f4f4f6', paper: '#09090a' },
  { name: 'Newsprint', ink: '#17171a', paper: '#f4f4f1' },
  { name: 'Vermilion', ink: '#f5411c', paper: '#fff6f2' },
  { name: 'Terminal', ink: '#b6f34a', paper: '#0d120b' },
  { name: 'Leaf', ink: '#0b8a4b', paper: '#f3f8f3' },
  { name: 'Grape', ink: '#3a1fb8', paper: '#dcd6ff' },
  { name: 'Rose', ink: '#e8347e', paper: '#fff3f8' },
]

export const effectNames: Record<Effect['kind'], string> = {
  none: 'None',
  dither: 'Dither',
  diffuse: 'Scan',
  halftone: 'Halftone',
  ascii: 'ASCII',
}

const scenesToShuffle: SceneId[] = [
  'clouds',
  'ring',
  'ridge',
  'dunes',
  'sun',
  'flow',
  'orb',
  'sweep',
]

const pick = <T>(items: readonly T[]) =>
  items[Math.floor(Math.random() * items.length)]

export const randomScene = () => {
  const { ink, paper } = pick(inkPairs)
  return {
    scene: pick(scenesToShuffle),
    seed: Math.round(Math.random() * 200) / 10,
    ink,
    paper,
  }
}

export const randomGradient = (): Gradient => ({
  ...pick(gradientPresets.filter((preset) => preset.type === 'mesh')),
  angle: Math.round(Math.random() * 360),
})
