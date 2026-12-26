import { shuffleColors, shuffleLayout } from './gradient'
import type { Effect, Gradient, Point, SceneId } from './types'

type GradientPreset = Gradient & { name: string }

const spots = (...pairs: [number, number][]): Point[] =>
  pairs.map(([x, y]) => ({ x, y }))

export const gradientPresets: GradientPreset[] = [
  {
    name: 'Sunrise',
    type: 'radial',
    angle: 0,
    stops: ['#fff8dc', '#ffd76e', '#f98a2e', '#9c1a16', '#140203'],
    center: { x: 0.5, y: 0.86 },
    tune: { radius: 46, warp: 12, ripple: 26 },
  },
  {
    name: 'Tide',
    type: 'mesh',
    angle: 135,
    stops: ['#dfe5ff', '#8ea2ff', '#ffd2bd', '#f4f0ff'],
  },
  {
    name: 'Ember',
    type: 'mesh',
    angle: 135,
    stops: ['#22102f', '#ff5a36', '#ffb65c', '#c2215f', '#3a0d3f'],
    points: spots(
      [0.1, 0.16],
      [0.58, 0.36],
      [0.88, 0.82],
      [0.3, 0.8],
      [0.9, 0.1],
    ),
    seed: 0.21,
    tune: { sharpness: 26, warp: 40, ripple: 18, swirl: 14 },
  },
  {
    name: 'Lagoon',
    type: 'mesh',
    angle: 135,
    stops: ['#052338', '#12a7a0', '#8fdcc6', '#1c58b0', '#e4f8f2'],
    points: spots(
      [0.08, 0.86],
      [0.46, 0.46],
      [0.82, 0.18],
      [0.14, 0.18],
      [0.88, 0.8],
    ),
    seed: 0.52,
    tune: { sharpness: 30, warp: 26, ripple: 24, swirl: -20 },
  },
  {
    name: 'Marble',
    type: 'fluid',
    angle: 0,
    stops: ['#101013', '#3d3c42', '#dcd6cd', '#8f897f', '#f5f2ec'],
    seed: 0.17,
    tune: { scale: 6, fold: 46, detail: 3, contrast: 40 },
  },
  {
    name: 'Magma',
    type: 'fluid',
    angle: 0,
    stops: ['#170204', '#7d0f12', '#ff5312', '#ffb52b', '#fff2c8'],
    seed: 0.58,
    tune: { scale: 8, fold: 36, detail: 3, contrast: 42 },
  },
  {
    name: 'Opal',
    type: 'fluid',
    angle: 0,
    stops: ['#f9f1ff', '#c6e7ff', '#ffd8ef', '#d9fde8', '#fff5d2'],
    seed: 0.29,
    tune: { scale: 4, fold: 50, detail: 2, contrast: 40 },
  },
  {
    name: 'Trench',
    type: 'fluid',
    angle: 0,
    stops: ['#01070f', '#03204a', '#0b4f9e', '#1fb6da', '#a5e8f2'],
    seed: 0.73,
    tune: { scale: 6, fold: 30, detail: 3, contrast: 34 },
  },
  {
    name: 'Aurora',
    type: 'silk',
    angle: 76,
    stops: ['#03071a', '#065043', '#1cc08a', '#b4f5d6', '#211d52'],
    seed: 0.4,
    tune: { frequency: 21, height: 45, bands: 15 },
  },
  {
    name: 'Sorbet',
    type: 'silk',
    angle: 60,
    stops: ['#ff9fcd', '#ffcaa6', '#fff2ae', '#bcf3e6', '#b0daff'],
    seed: 0.12,
    tune: { frequency: 17, height: 50, bands: 11 },
  },
  {
    name: 'Velvet',
    type: 'silk',
    angle: 110,
    stops: ['#15020b', '#600f30', '#ab1740', '#ff5672', '#2f0715'],
    seed: 0.85,
    tune: { frequency: 38, height: 40, bands: 22 },
  },
  {
    name: 'Dunes',
    type: 'silk',
    angle: 98,
    stops: ['#402617', '#a55830', '#ebb78a', '#f7e5cd', '#cb7f50'],
    seed: 0.62,
    tune: { frequency: 29, height: 30, bands: 26 },
  },
  {
    name: 'Lanterns',
    type: 'orbs',
    angle: 135,
    ground: '#04142a',
    stops: ['#ff6a13', '#1568d3', '#ffb877', '#0a3565', '#74a9ff'],
    points: spots(
      [0.18, 0.3],
      [0.76, 0.68],
      [0.54, 0.14],
      [0.34, 0.84],
      [0.92, 0.28],
    ),
    seed: 0.5,
    tune: { size: 47, softness: 85, variety: 40 },
  },
  {
    name: 'Petals',
    type: 'orbs',
    angle: 135,
    ground: '#fdf6ed',
    stops: ['#ff7f61', '#ffca68', '#f8a9d3', '#96c5fd'],
    points: spots([0.2, 0.32], [0.66, 0.2], [0.82, 0.78], [0.38, 0.86]),
    seed: 0.33,
    tune: { size: 46, softness: 80, variety: 50 },
  },
  {
    name: 'Neon rib',
    type: 'orbs',
    angle: 135,
    ground: '#080411',
    stops: ['#ff17a6', '#14dcf6', '#7f38ff', '#ff7414'],
    points: spots([0.24, 0.36], [0.74, 0.3], [0.5, 0.82], [0.92, 0.86]),
    seed: 0.77,
    tune: { size: 46, softness: 88, variety: 30, glass: 58, ribs: 22 },
  },
  {
    name: 'Spectrum',
    type: 'conic',
    angle: 90,
    stops: ['#ff706c', '#ffdb48', '#6fcd80', '#5399ff', '#c983ff'],
    tune: { twist: 20, warp: 14, ripple: 22 },
  },
  {
    name: 'Reeded',
    type: 'mesh',
    angle: 135,
    stops: ['#ff6468', '#ff9d6b', '#5f89e6', '#3dd3dc', '#1c1b31'],
    seed: 0.47,
    tune: { warp: 30, glass: 60, ribs: 22 },
  },
  {
    name: 'Mosaic',
    type: 'silk',
    angle: 120,
    stops: ['#0e1c2c', '#43607d', '#e1e2df', '#ff6f3c'],
    seed: 0.58,
    tune: { frequency: 25, height: 55, bands: 17, pixels: 42 },
  },
  {
    name: 'Horizon',
    type: 'linear',
    angle: 180,
    stops: ['#101a30', '#7d42ec', '#f47bb9', '#fdbd7b'],
    tune: { warp: 16, ripple: 6 },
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

/** A fresh gradient: someone's settings, new colors, a new arrangement. */
export function randomGradient(): Gradient {
  const { name: _, ...preset } = pick(gradientPresets.slice(0, 19))
  return shuffleLayout(shuffleColors(preset))
}
