import { crafts } from './crafts'
import { isStudio, studio, studioIds } from './studio'
import type {
  Backdrop,
  CraftId,
  Gradient,
  LitId,
  Wallpaper,
  WallpaperId,
} from './types'

/** Wallpapers that the graphics card paints. */
const lit: Record<LitId, Wallpaper> = {
  drape: {
    name: 'Drape',
    seed: 0.3,
    colorways: [
      ['#1a0b2e', '#3b0a45', '#d6246e', '#ff5f1f', '#ffb347'],
      ['#dfe6ff', '#f7f8ff', '#b8c6ff', '#ffffff', '#ffd9cc'],
      ['#03130f', '#0a3d33', '#12a37c', '#c7f59b'],
    ],
  },
  horizon: {
    name: 'Horizon',
    seed: 0.4,
    colorways: [
      ['#04050d', '#141b52', '#4b5bff', '#ff9d6b', '#fff1d6'],
      ['#050a0b', '#0c3b3a', '#1fae92', '#d8f7a1', '#ffffff'],
      ['#0b0509', '#4a0f3a', '#f0367a', '#ffb27a', '#fff4e2'],
    ],
  },
  panes: {
    name: 'Glass',
    seed: 0.45,
    colorways: [
      ['#0c1445', '#2f55ff', '#9ec1ff', '#ffd6c0', '#ff7a4a'],
      ['#ffe9dc', '#ffc2d1', '#d9c7ff', '#b9d8ff', '#f3f7ff'],
      ['#08130f', '#0f5c45', '#69d19a', '#f3f7c8'],
    ],
  },
  dunes: {
    name: 'Dunes',
    seed: 0.4,
    colorways: [
      ['#ffe3c4', '#ffb98a', '#f07a4b', '#b23a48', '#3d1438'],
      ['#dbe7ff', '#b3c8f7', '#7d97dd', '#46589f', '#1b2350'],
      ['#f6f1e7', '#e6dcc9', '#c9bba1', '#9b8f7c', '#4d473f'],
    ],
  },
  aurora: {
    name: 'Aurora',
    seed: 0.1,
    colorways: [
      ['#04070f', '#0b2a3a', '#0fa47f', '#7df0b5', '#8a6bff'],
      ['#07050f', '#25124f', '#7b3cff', '#ff6bc1', '#ffc7a1'],
      ['#030812', '#0c2456', '#2f7bff', '#8fe3ff', '#4c5cff'],
    ],
  },
  bloom: {
    name: 'Petals',
    seed: 0.45,
    colorways: [
      ['#140a24', '#4a1d8c', '#c03cc4', '#ff7a90', '#ffd9b0'],
      ['#1b2a8c', '#4c6bff', '#a8bcff', '#eef1ff'],
      ['#5a1608', '#e2491b', '#ff9a55', '#ffe9d1'],
    ],
  },
  haze: {
    name: 'Haze',
    seed: 0.45,
    colorways: [
      ['#f3ede4', '#ffb08a', '#ff5f4a', '#8d7bff', '#ffe0a8'],
      ['#0c0d1a', '#2b3cff', '#7a2fd0', '#ff6a5a'],
      ['#eef3ee', '#a8dcc0', '#5fb7d4', '#f6e6a4'],
    ],
  },
  eclipse: {
    name: 'Eclipse',
    seed: 0.2,
    colorways: [
      ['#080509', '#3a0f1c', '#e0451f', '#ffae5c', '#fff4dd'],
      ['#05060e', '#131b4d', '#3f5bff', '#a9c0ff', '#ffffff'],
      ['#060606', '#262629', '#77777f', '#d8d8dc', '#ffffff'],
    ],
  },
  slats: {
    name: 'Slats',
    seed: 0.45,
    colorways: [
      ['#10131f', '#28308a', '#7a6cff', '#ffa6c0', '#ffe9cf'],
      ['#fff3e6', '#ffc79c', '#ff8a5c', '#e0503f'],
      ['#0a1512', '#12574a', '#4fc3a1', '#e9f7d5'],
    ],
  },
  liquid: {
    name: 'Liquid',
    seed: 0.5,
    colorways: [
      ['#0d0f1c', '#2b3a9c', '#8fa6ff', '#ffd0b8', '#f4f1ff'],
      ['#17171a', '#55555e', '#b9b9c4', '#f2f2f6'],
      ['#2a0714', '#a3123f', '#ff5a5f', '#ffd2b0'],
    ],
  },
  orb: {
    name: 'Lamp',
    seed: 0.45,
    colorways: [
      ['#0b0b14', '#2a1a5e', '#ff4f6d', '#ffb16a', '#fff0d8'],
      ['#eef0f7', '#8fa4ff', '#5468ff', '#ffb8a0', '#ffffff'],
      ['#07110f', '#0d5247', '#2fc79a', '#e5f7a6'],
    ],
  },
  shafts: {
    name: 'Daylight',
    seed: 0.45,
    colorways: [
      ['#070b12', '#12303a', '#3f7f7a', '#d9c48c', '#fff6dc'],
      ['#0a0714', '#2b1a5c', '#7c4be0', '#ff9fb8', '#fff0e4'],
      ['#f3e6d6', '#ffd9ae', '#ffc27a', '#fff4e0'],
    ],
  },
  smoke: {
    name: 'Ink',
    seed: 0.45,
    colorways: [
      ['#0a0a0f', '#2b2f52', '#7a7fc0', '#d9c6ea', '#fdf4f0'],
      ['#f4f1ec', '#dcd6e6', '#8d93d6', '#2c2f7a'],
      ['#120607', '#6b1420', '#e2532f', '#ffd3a1'],
    ],
  },
  contours: {
    name: 'Contours',
    seed: 0.8,
    colorways: [
      ['#0c1412', '#123a30', '#2f9c78', '#c9f2a8'],
      ['#f4f3ee', '#e4e1d6', '#b9b39f', '#4a463c'],
      ['#0b0d1c', '#1a2150', '#4b5bff', '#c3ccff'],
    ],
  },
}

export const wallpapers: Record<WallpaperId, Wallpaper> = {
  ...studio,
  ...lit,
  ...crafts,
}

// Keep retired painters available when opening a saved design. Only these
// lists feed the picker, suggested wallpapers and random choices.
export const litIds = (Object.keys(lit) as LitId[]).filter(
  (id) => id !== 'dunes' && id !== 'contours',
)
export const craftIds = (Object.keys(crafts) as CraftId[]).filter(
  (id) => id !== 'stage' && id !== 'mosaic',
)
export const wallpaperIds: WallpaperId[] = [
  ...studioIds,
  ...litIds,
  ...craftIds,
]

/** A wallpaper in one of its own colorways, or in the colors given. */
export const dressed = (
  wallpaper: WallpaperId,
  stops = wallpapers[wallpaper].colorways[0],
): Pick<Backdrop, 'wallpaper' | 'seed' | 'gradient' | 'studio'> => ({
  wallpaper,
  studio: isStudio(wallpaper) ? studio[wallpaper].settings : undefined,
  seed: wallpapers[wallpaper].seed,
  gradient: { type: 'mesh', angle: 135, stops },
})

const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)]

/** Any wallpaper in any of its colorways. Locked colors are kept. */
export function randomWallpaper({ stops, locks }: Gradient) {
  const wallpaper = pick(wallpaperIds)
  const { gradient, studio } = dressed(
    wallpaper,
    pick(wallpapers[wallpaper].colorways),
  )
  const next = gradient.stops.map((stop, i) => (locks?.[i] ? stops[i] : stop))
  return { wallpaper, studio, gradient: { ...gradient, stops: next, locks } }
}
