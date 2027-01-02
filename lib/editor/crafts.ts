import type { CraftId, Wallpaper } from './types'

/** Wallpapers that look made by hand. The first colorway is the original. */
export const crafts: Record<CraftId, Wallpaper> = {
  organ: {
    name: 'Pipes',
    seed: 2.1,
    colorways: [
      ['#e8ecf6', '#a9bbf0', '#4a63d8', '#1c2a78'],
      ['#fff1e6', '#ffb48f', '#e2563b', '#5c1220'],
      ['#0a1512', '#10584a', '#43b893', '#e3f7cf'],
    ],
  },
  paper: {
    name: 'Cut paper',
    seed: 1.2,
    colorways: [
      ['#ffe9d6', '#ffb38a', '#f0654a', '#a8324a', '#3a1238'],
      ['#eaf0ff', '#b5c6ff', '#6d87ee', '#33449f', '#141a47'],
      ['#eef6ea', '#b9dbb2', '#6fae7e', '#2f6b58', '#0f2f2e'],
    ],
  },
  ribbon: {
    name: 'Ribbon',
    seed: 0.4,
    colorways: [
      ['#0d1030', '#3346e0', '#8ba2ff', '#ffd4c2', '#ff8a5c'],
      ['#230a1d', '#a3174f', '#ff5c6c', '#ffc3a0', '#fff0dc'],
      ['#f4f5fb', '#ccd4f4', '#8c9ce6', '#ffffff', '#ffc9b8'],
    ],
  },
  beads: {
    name: 'Beads',
    seed: 5.2,
    colorways: [
      ['#0c1f1c', '#0f5a4a', '#2fae7f', '#d8f59a'],
      ['#120d2e', '#3b2a9c', '#8a75ff', '#ffd3e4'],
      ['#2b0d0a', '#9c2c16', '#ff7a3d', '#ffe3b0'],
    ],
  },
  pleats: {
    name: 'Pleats',
    seed: 0.3,
    colorways: [
      ['#f4c6d8', '#d977b0', '#7d4bc9', '#2f2a8c'],
      ['#dbe8ff', '#8fb2ff', '#3f63e8', '#141e66'],
      ['#fff0d9', '#ffc27d', '#ef7a3c', '#7a2414'],
    ],
  },
  stage: {
    name: 'Stage',
    seed: 0,
    colorways: [
      ['#141423', '#2b2b52', '#5a5aa8', '#c9c4f2'],
      ['#1d0b12', '#54182c', '#b8455a', '#ffd0c2'],
      ['#0c1716', '#1a413c', '#3f8f7f', '#cdf0dc'],
    ],
  },
  overprint: {
    name: 'Overprint',
    seed: 0.6,
    colorways: [
      ['#f7f1e3', '#ffc93c', '#ff5a4f', '#2f6bff'],
      ['#f4f5fb', '#8fe0d0', '#5b6bff', '#ff7ab0'],
      ['#fbf4ee', '#ff9f7a', '#7a5cff', '#1fae8c'],
    ],
  },
  quarry: {
    name: 'Quarry',
    seed: 0.9,
    colorways: [
      ['#fbe6c9', '#f2b36b', '#cf6a35', '#6d2418', '#210a0c'],
      ['#e6edf8', '#a8bddc', '#6480b0', '#2a3c69', '#0c1330'],
      ['#f2f0ea', '#cbc6b8', '#948d7c', '#55503f', '#1d1b14'],
    ],
  },
  weave: {
    name: 'Weave',
    seed: 1.4,
    colorways: [
      ['#f3ede2', '#d9c6a5', '#8fa58c', '#38564f'],
      ['#eef1ff', '#b9c4f5', '#6a7bd9', '#26307a'],
      ['#fff0ea', '#ffbfa6', '#d9705a', '#6b2433'],
    ],
  },
  mosaic: {
    name: 'Mosaic',
    seed: 3.3,
    colorways: [
      ['#f4efe6', '#ff6b3d', '#1f3bff', '#ffc02e', '#101018'],
      ['#eef4f1', '#17966e', '#ffd166', '#ff8fa3', '#12302b'],
      ['#f3f0ff', '#7a5cff', '#ff8a5c', '#2ec4d6', '#171232'],
    ],
  },
  arches: {
    name: 'Arches',
    seed: 0.8,
    colorways: [
      ['#ffe3d3', '#ffb59e', '#e87a7a', '#7b3b63'],
      ['#e4ecff', '#a9c0ff', '#6a80e0', '#2c3480'],
      ['#f3f4e4', '#cfd99a', '#7fa463', '#2f5a47'],
    ],
  },
  scales: {
    name: 'Scales',
    seed: 1.1,
    colorways: [
      ['#dff6f0', '#8bd8d2', '#2f8fb0', '#123a6b'],
      ['#ffeadb', '#ffab8a', '#e0506a', '#5e1748'],
      ['#f0ecff', '#b8a6ff', '#7455e0', '#2a1a6b'],
    ],
  },
}
