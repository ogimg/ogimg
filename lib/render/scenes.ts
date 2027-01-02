import type { ArtworkId, Backdrop, FieldId } from '../editor/types'
import { fbm, noise, smoothstep } from './noise'

/**
 * A scene returns ink density for a point. `x` is centered and measured in
 * canvas heights, and `y` runs from -0.5 at the top to 0.5 at the bottom.
 */
type Scene = (x: number, y: number, seed: number) => number

const clamp = (value: number) => Math.min(1, Math.max(0, value))

/** Distance to the squircle that forms the hole in the ogimg mark. */
function hole(x: number, y: number) {
  const qx = Math.abs(x) - 0.24
  const qy = Math.abs(y) - 0.24
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    0.2
  )
}

function ringHeight(x: number, y: number) {
  const depth = Math.min(1 - Math.hypot(x, y), hole(x, y))
  const t = clamp(depth / 0.3)
  return Math.sqrt(1 - (1 - t) ** 2)
}

/** Lights a height field from the upper left and returns brightness. */
function shade(
  height: (x: number, y: number) => number,
  x: number,
  y: number,
  angle: number,
) {
  const e = 0.012
  const gx = (height(x + e, y) - height(x - e, y)) / (2 * e)
  const gy = (height(x, y + e) - height(x, y - e)) / (2 * e)
  const nx = -gx * 0.42
  const ny = -gy * 0.42
  const length = Math.hypot(nx, ny, 1)
  const lx = Math.cos(angle) * 0.8
  const ly = Math.sin(angle) * 0.8
  const dot = (nx * lx + ny * ly + 0.62) / (length * Math.hypot(lx, ly, 0.62))
  return clamp(dot)
}

/** Height of a cloth. Two bends of noise make the folds. */
function cloth(x: number, y: number, seed: number) {
  const s = seed * 3.7
  const bend = (dx: number, dy: number) => noise(dx + s, dy + s) * 2 - 1
  const px = x + 0.42 * bend(x * 1.5, y * 1.5)
  const py = y + 0.42 * bend(x * 1.5 + 17, y * 1.5 + 17)
  const across = px * 1.5 + py * 0.9
  return (
    0.5 * Math.sin(across * 3.4 + 1.9 * bend(px * 0.9, py * 1.4)) +
    0.21 * Math.sin(across * 7.3 + 2.4 * bend(px * 1.6 + 5, py * 1.6 + 5))
  )
}

const scenes: Record<FieldId, Scene> = {
  ring(x, y, seed) {
    const px = (x - 0.42) / 0.62
    const py = (y - 0.06) / 0.62
    const depth = Math.min(1 - Math.hypot(px, py), hole(px, py))
    if (depth <= 0) {
      const haze = fbm(x * 2 + seed * 7, y * 2.4 + 3)
      return smoothstep(0.55, 1, haze) * 0.4
    }
    const light = shade(ringHeight, px, py, -2.3 + seed * 0.7)
    return clamp(1.04 - light * 0.98 + (fbm(x * 3 + seed, y * 3) - 0.5) * 0.4)
  },

  clouds(x, y, seed) {
    const ox = seed * 9.7
    const wx = fbm(x * 1.7 + ox, y * 2.2)
    const wy = fbm(x * 1.7 + ox + 5, y * 2.2 + 9)
    const cloud = fbm(x * 1.5 + wx * 1.6 + ox, y * 2.3 + wy * 1.5)
    const bank = smoothstep(0.36, 0.72, cloud + y * 0.22)
    return clamp(0.96 - bank * 0.94 - y * 0.12)
  },

  ridge(x, y, seed) {
    const layers = 4
    for (let i = layers - 1; i >= 0; i--) {
      const depth = i / (layers - 1)
      const ox = seed * 3.1 + i * 17.3
      const frequency = 1.1 + (1 - depth) * 1.5
      const line = (at: number) => {
        const ridged =
          1 - Math.abs(2 * fbm(at * frequency + ox, i * 3.7, 6) - 1)
        return 0.2 + depth * 0.3 - ridged ** 2 * (0.62 - depth * 0.24) + 0.1
      }
      const top = line(x)
      if (y < top) continue
      const slope = (line(x + 0.012) - line(x - 0.012)) / 0.024
      const rock =
        1 - Math.abs(2 * fbm(x * 7 + ox, (y - top) * 5 + x * 3, 5) - 1)
      const face = clamp(0.5 + slope * 0.55)
      const body = 0.18 + depth * 0.34
      const mist = smoothstep(0, 0.42, y - top) * 0.34 * (1 - depth)
      return clamp(body + face * 0.52 + (rock - 0.55) * 0.95 - mist)
    }
    const haze = fbm(x * 1.4 + seed * 5, y * 3.4)
    return smoothstep(0.5, 0.95, haze) * 0.5 * smoothstep(0.2, -0.5, y)
  },

  dunes(x, y, seed) {
    for (let i = 5; i >= 0; i--) {
      const depth = i / 5
      const ox = seed * 2.3 + i * 1.9
      const line = (at: number) =>
        -0.16 +
        depth * 0.56 +
        Math.sin(at * (1.5 + (1 - depth) * 1.4) + ox * 2.1) * 0.07 +
        fbm(at * 0.9 + ox, i) * 0.12
      const top = line(x)
      if (y < top) continue
      const slope = (line(x + 0.02) - line(x - 0.02)) / 0.04
      const fall = smoothstep(0, 0.3, y - top)
      return clamp(0.78 - fall * 0.72 + slope * 0.9)
    }
    return smoothstep(-0.05, -0.62, y) * 0.55
  },

  sun(x, y, seed) {
    const cx = ((seed * 0.37) % 1) * 0.6 - 0.3
    const distance = Math.hypot(x - cx, y - 0.06)
    const horizon = 0.17
    if (y > horizon) {
      const ripple = Math.sin(
        90 / (y - horizon + 0.17) + fbm(x * 5, y * 16) * 5 + seed,
      )
      const glint = smoothstep(0.42, 0, Math.abs(x - cx) * 0.9)
      return clamp(0.82 - glint * 0.5 + ripple * 0.2 * (0.4 + glint))
    }
    if (distance < 0.27) return clamp(0.04 + smoothstep(-0.2, 0.17, y) * 0.24)
    return clamp(0.86 - smoothstep(0.86, 0.26, distance) * 0.62)
  },

  flow(x, y, seed) {
    const ox = seed * 6.1
    const wx = fbm(x * 1.1 + ox, y * 1.1, 4)
    const wy = fbm(x * 1.1 + 8 + ox, y * 1.1 + 2, 4)
    const field = fbm(x * 0.9 + wx * 2.4, y * 0.9 + wy * 2.4 + ox, 4)
    return clamp(0.5 + 0.5 * Math.sin(field * 26 + x * 1.2)) ** 1.25
  },

  orb(x, y, seed) {
    const px = (x - 0.4) / 0.4
    const py = y / 0.4
    const radius = Math.hypot(px, py)
    if (radius > 1) {
      const halo = smoothstep(1.55, 1, radius) * 0.34
      return halo * smoothstep(-1.6, 1, px * 0.5 + py)
    }
    const z = Math.sqrt(1 - radius * radius)
    const angle = -2.25 + seed * 0.6
    const light =
      px * Math.cos(angle) * 0.72 + py * Math.sin(angle) * 0.72 + z * 0.66
    const swirl = fbm(px * 1.6 + z + seed * 4, py * 3.4 + z * 0.6, 4) - 0.5
    return clamp(0.98 - Math.max(0, light) * 1.02 + swirl * 0.5)
  },

  folds(x, y, seed) {
    const e = 0.008
    const height = cloth(x, y, seed)
    const nx = ((height - cloth(x + e, y, seed)) / e) * 0.34
    const ny = ((height - cloth(x, y + e, seed)) / e) * 0.34
    // Light falls from the upper left, and the valleys hold the ink.
    const light = (0.75 - nx * 0.55 - ny * 0.7) / Math.hypot(nx, ny, 1) / 1.16
    return clamp(1.06 - light * 0.8 - height * 0.62)
  },

  sweep(x, y, seed) {
    const angle = seed * 0.8 + 0.6
    const along = x * Math.cos(angle) + y * Math.sin(angle)
    const bend = (fbm(x * 0.9 + seed, y * 0.9 + 4, 3) - 0.5) * 0.7
    return smoothstep(-0.55, 0.85, along + bend)
  },
}

export const sceneNames: Record<FieldId | ArtworkId, string> = {
  folds: 'Folds',
  alpine: 'Alpine',
  clouds: 'Clouds',
  ring: 'Ring',
  ridge: 'Ridge',
  dunes: 'Dunes',
  sun: 'Sun',
  flow: 'Flow',
  orb: 'Orb',
  sweep: 'Sweep',
  wave: 'Wave',
  orbit: 'Orbit',
  mist: 'Mist',
  prism: 'Prism',
  blueprint: 'Guides',
  petals: 'Petals',
  beads: 'Beads',
  mosaic: 'Mosaic',
  tubes: 'Tubes',
  comet: 'Comet',
  ribbon: 'Ribbon',
  contour: 'Contour',
  echo: 'Echo',
  globe: 'Globe',
  dial: 'Dial',
  terrain: 'Terrain',
  rosette: 'Rosette',
  shell: 'Shell',
  tiles: 'Tiles',
  blocks: 'Blocks',
  arches: 'Arches',
}

export const sceneIds = Object.keys(sceneNames) as (keyof typeof sceneNames)[]
export const fieldIds = Object.keys(scenes) as FieldId[]

/** How much of the backdrop shows at a point, from 0 to 1. */
export function clearance(side: Backdrop['clear'], u: number, v: number) {
  if (side === 'left') return smoothstep(0.3, 0.86, u)
  if (side === 'right') return smoothstep(0.7, 0.14, u)
  if (side === 'top') return smoothstep(0.24, 0.8, v)
  if (side === 'bottom') return smoothstep(0.76, 0.2, v)
  return 1
}

type SceneOptions = Pick<Backdrop, 'seed' | 'zoom' | 'density' | 'clear'>

export function sampleScene(
  id: FieldId,
  cols: number,
  rows: number,
  aspect: number,
  options: SceneOptions,
) {
  const values = new Float32Array(cols * rows)
  const scene = scenes[id]
  const scale = 100 / options.zoom
  // 50 leaves the scene as drawn. Lower thins the ink and higher floods it.
  const bias = (options.density - 50) / 50
  for (let row = 0; row < rows; row++) {
    const y = ((row + 0.5) / rows - 0.5) * scale
    for (let col = 0; col < cols; col++) {
      const x = ((col + 0.5) / cols - 0.5) * aspect * scale
      const shown = clearance(options.clear, col / cols, row / rows)
      if (!shown) continue
      const value = clamp(scene(x, y, options.seed) + bias * 0.45)
      values[row * cols + col] = value * shown
    }
  }
  return values
}
