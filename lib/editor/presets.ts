import type { Effect, Gradient, Point, SceneId } from './types'

type GradientPreset = Gradient & { name: string }

const spots = (...pairs: [number, number][]): Point[] =>
  pairs.map(([x, y]) => ({ x, y }))

export const gradientPresets: GradientPreset[] = [
  {
    name: 'Campfire',
    type: 'radial',
    angle: 0,
    stops: ['#ffe9c2', '#ffae4d', '#ee5a24', '#7c1d2e', '#160a18'],
    center: { x: 0.34, y: 0.94 },
    tune: { radius: 50, warp: 18, ripple: 16 },
  },
  {
    name: 'Cloud Wash',
    type: 'cloud',
    angle: 150,
    stops: ['#e0f6fc', '#fffbed', '#a6edff', '#56bdff', '#0078ff'],
    seed: 0.27,
    tune: { softness: 70, detail: 5 },
  },
  {
    name: 'Tide',
    type: 'mesh',
    angle: 135,
    stops: ['#dfe5ff', '#8ea2ff', '#ffd2bd', '#f4f0ff'],
  },
  {
    name: 'Kiln',
    type: 'mesh',
    angle: 135,
    stops: ['#2a1420', '#e4572e', '#f3a65a', '#8f2d3f', '#f7d9b8'],
    points: spots(
      [0.06, 0.9],
      [0.7, 0.72],
      [0.96, 0.24],
      [0.28, 0.3],
      [0.62, 0],
    ),
    seed: 0.36,
    tune: { sharpness: 20, warp: 24, ripple: 10, swirl: -12 },
  },
  {
    name: 'Tidepool',
    type: 'mesh',
    angle: 135,
    stops: ['#06262f', '#0f7c86', '#f2c879', '#55c7b5', '#123f63'],
    points: spots(
      [0.94, 0.92],
      [0.4, 0.66],
      [0.06, 0.04],
      [0.2, 0.34],
      [0.8, 0.2],
    ),
    seed: 0.64,
    tune: { sharpness: 24, warp: 30, ripple: 14, swirl: 10 },
  },
  {
    name: 'Soapstone',
    type: 'fluid',
    angle: 0,
    stops: ['#20242a', '#59636b', '#c9d0d1', '#f6f7f4', '#a3adb0'],
    seed: 0.42,
    tune: { scale: 10, fold: 28, detail: 3, contrast: 30 },
  },
  {
    name: 'Wildfire',
    type: 'fluid',
    angle: 0,
    stops: ['#1c0b12', '#a11d1d', '#ff6a2b', '#ffd36b', '#4a0f1d'],
    seed: 0.11,
    tune: { scale: 6, fold: 22, detail: 2, contrast: 34 },
  },
  {
    name: 'Abalone',
    type: 'fluid',
    angle: 0,
    stops: ['#e6f4f1', '#b9e0e6', '#f1d6e8', '#fbf0dc', '#cfd3f5'],
    seed: 0.9,
    tune: { scale: 4, fold: 32, detail: 2, contrast: 38 },
  },
  {
    name: 'Deep end',
    type: 'fluid',
    angle: 0,
    stops: ['#04101c', '#0a3c5f', '#1390a6', '#9fe3d6', '#0b2440'],
    seed: 0.35,
    tune: { scale: 5, fold: 26, detail: 2, contrast: 30 },
  },
  {
    name: 'Northern',
    type: 'silk',
    angle: 84,
    stops: ['#070b1e', '#1a2f6b', '#2fd6a3', '#e0ffe4', '#5a2a86'],
    seed: 0.55,
    tune: { frequency: 14, height: 38, bands: 12 },
  },
  {
    name: 'Gelato',
    type: 'silk',
    angle: 42,
    stops: ['#ffb7a8', '#ffe2c4', '#f6c6e0', '#d3e9c8', '#fff7e6'],
    seed: 0.3,
    tune: { frequency: 12, height: 44, bands: 14 },
  },
  {
    name: 'Merlot',
    type: 'silk',
    angle: 128,
    stops: ['#1a0710', '#4e1030', '#9c2a4f', '#f0899a', '#5f1846'],
    seed: 0.7,
    tune: { frequency: 24, height: 46, bands: 18 },
  },
  {
    name: 'Terracotta',
    type: 'silk',
    angle: 154,
    stops: ['#5b2c22', '#b9603f', '#e8a87c', '#fbe9d7', '#8c4a3a'],
    seed: 0.48,
    tune: { frequency: 18, height: 34, bands: 20 },
  },
  {
    name: 'Harbor lights',
    type: 'orbs',
    angle: 135,
    ground: '#0b1026',
    stops: ['#ffb347', '#3a6ff7', '#ff5d73', '#1fb5a8', '#fff0c9'],
    points: spots(
      [0.12, 0.74],
      [0.42, 0.24],
      [0.68, 0.86],
      [0.94, 0.5],
      [0.72, 0.1],
    ),
    seed: 0.18,
    tune: { size: 38, softness: 74, variety: 55 },
  },
  {
    name: 'Confetti',
    type: 'orbs',
    angle: 135,
    ground: '#fff9f2',
    stops: ['#ff9fb2', '#9fd8cb', '#ffd57e', '#b8b5ff', '#ff8f6b'],
    points: spots(
      [0.08, 0.2],
      [0.36, 0.78],
      [0.56, 0.22],
      [0.82, 0.62],
      [0.98, 0.08],
    ),
    seed: 0.6,
    tune: { size: 42, softness: 82, variety: 60 },
  },
  {
    name: 'Jukebox',
    type: 'orbs',
    angle: 135,
    ground: '#12061f',
    stops: ['#ff3d81', '#ffb000', '#6a4dff', '#00c2b8'],
    points: spots([0.1, 0.5], [0.36, 0.14], [0.66, 0.6], [0.94, 0.3]),
    seed: 0.24,
    tune: { size: 52, softness: 80, variety: 24, glass: 64, ribs: 16 },
  },
  {
    name: 'Pinwheel',
    type: 'conic',
    angle: 40,
    stops: ['#f25f5c', '#ffb86b', '#f7e28b', '#70c1b3', '#5068d9', '#a95fc4'],
    tune: { twist: -26, warp: 10, ripple: 12 },
  },
  {
    name: 'Corduroy',
    type: 'mesh',
    angle: 135,
    stops: ['#f4b393', '#fc6471', '#3b3561', '#8fb8de', '#f7ede2'],
    seed: 0.83,
    tune: { sharpness: 22, warp: 16, glass: 70, ribs: 28 },
  },
  {
    name: 'Pool tiles',
    type: 'silk',
    angle: 30,
    stops: ['#0c4a6e', '#2a9fd0', '#a8e6ef', '#fdf3d8'],
    seed: 0.2,
    tune: { frequency: 16, height: 40, bands: 15, pixels: 36 },
  },
  {
    name: 'Last light',
    type: 'linear',
    angle: 180,
    stops: ['#1b1f4b', '#5a4a9f', '#d9798b', '#f9b27c', '#ffe9c9'],
    tune: { warp: 10, ripple: 4 },
  },
  {
    name: 'Coral',
    type: 'mesh',
    angle: 90,
    stops: ['#ffb199', '#ff5e7a', '#7a3cf0', '#ffd9c7'],
  },
  {
    name: 'Ultramarine',
    type: 'mesh',
    angle: 200,
    stops: ['#0b1026', '#2440ff', '#0b0b14', '#7a8dff'],
  },
  {
    name: 'Mint',
    type: 'mesh',
    angle: 135,
    stops: ['#d9f7e5', '#7be0b0', '#e9ffd0', '#baf0ff'],
  },
  {
    name: 'Apricot',
    type: 'mesh',
    angle: 45,
    stops: ['#ffe9a8', '#ffb35c', '#ff7d6b', '#fff3d6'],
  },
  {
    name: 'Orchid',
    type: 'mesh',
    angle: 300,
    stops: ['#1b0f2e', '#7a3cf0', '#e8347e', '#140a1f'],
  },
  { name: 'Sky', type: 'linear', angle: 180, stops: ['#dfe9ff', '#ffffff'] },
  {
    name: 'Morning',
    type: 'linear',
    angle: 180,
    stops: ['#7fb2ff', '#cfe3ff', '#ffe7d2'],
  },
  {
    name: 'Guava',
    type: 'linear',
    angle: 135,
    stops: ['#ff8a5c', '#e8347e'],
  },
  { name: 'Slate', type: 'linear', angle: 160, stops: ['#17171d', '#34343f'] },
  {
    name: 'Spotlight',
    type: 'radial',
    angle: 0,
    stops: ['#3b4bff', '#10123a', '#07070d'],
  },
  {
    name: 'Paper',
    type: 'radial',
    angle: 0,
    stops: ['#ffffff', '#e7e9f4', '#cfd4ea'],
  },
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
  'folds',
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
