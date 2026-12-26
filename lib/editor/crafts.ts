import type { CraftId } from './types'

type Craft = {
  name: string
  /** The colors it comes in. New ones can be mixed in the Colors card. */
  colors: string[]
  seed: number
}

export const crafts: Record<CraftId, Craft> = {
  paper: {
    name: 'Cut paper',
    colors: ['#ffe9d6', '#ffb38a', '#f0654a', '#a8324a', '#3a1238'],
    seed: 1.2,
  },
  ribbon: {
    name: 'Ribbon',
    colors: ['#0d1030', '#3346e0', '#8ba2ff', '#ffd4c2', '#ff8a5c'],
    seed: 0.4,
  },
  organ: {
    name: 'Pipes',
    colors: ['#e8ecf6', '#a9bbf0', '#4a63d8', '#1c2a78'],
    seed: 2.1,
  },
  overprint: {
    name: 'Overprint',
    colors: ['#f7f1e3', '#ffc93c', '#ff5a4f', '#2f6bff'],
    seed: 0.6,
  },
  pleats: {
    name: 'Pleats',
    colors: ['#f4c6d8', '#d977b0', '#7d4bc9', '#2f2a8c'],
    seed: 0.3,
  },
  stage: {
    name: 'Stage',
    colors: ['#141423', '#2b2b52', '#5a5aa8', '#c9c4f2'],
    seed: 0,
  },
  beads: {
    name: 'Beads',
    colors: ['#0c1f1c', '#0f5a4a', '#2fae7f', '#d8f59a'],
    seed: 5.2,
  },
  quarry: {
    name: 'Quarry',
    colors: ['#fbe6c9', '#f2b36b', '#cf6a35', '#6d2418', '#210a0c'],
    seed: 0.9,
  },
  weave: {
    name: 'Weave',
    colors: ['#f3ede2', '#d9c6a5', '#8fa58c', '#38564f'],
    seed: 1.4,
  },
  mosaic: {
    name: 'Mosaic',
    colors: ['#f4efe6', '#ff6b3d', '#1f3bff', '#ffc02e', '#101018'],
    seed: 3.3,
  },
  arches: {
    name: 'Arches',
    colors: ['#ffe3d3', '#ffb59e', '#e87a7a', '#7b3b63'],
    seed: 0.8,
  },
  scales: {
    name: 'Scales',
    colors: ['#dff6f0', '#8bd8d2', '#2f8fb0', '#123a6b'],
    seed: 1.1,
  },
}

export const craftIds = Object.keys(crafts) as CraftId[]
