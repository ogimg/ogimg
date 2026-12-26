import { hexToOklab, hexToOklch, oklchToHex } from '../../editor/oklab'
import type { Context } from '../surface'

/** Every background is made on this board, then scaled to cover the canvas. */
export const board = { width: 1200, height: 630 }

/** What a maker works with. */
export type Bench = {
  ctx: Context
  /** The person's colors, blended: 0 is the first one and 1 the last. */
  at: (place: number) => string
  colors: string[]
  /** The same numbers every time for one seed. */
  random: () => number
  /** Changes slowly with the seed, for moving waves and centers. */
  seed: number
  /** How strong the light and shade are. 1 is as designed. */
  depth: number
  /** Casts a shadow from everything drawn inside `draw`. */
  shade: (
    options: { blur: number; x?: number; y?: number; alpha?: number },
    draw: () => void,
  ) => void
}

export type Maker = (bench: Bench) => void

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value))

/** Blends through every color in OKLab, so the middle never turns grey. */
export function blender(colors: string[]) {
  const labs = colors.map(hexToOklab)
  return (place: number) => {
    const spot = clamp(place) * (labs.length - 1)
    const index = Math.min(labs.length - 2, Math.floor(spot))
    if (index < 0) return colors[0]
    const share = spot - index
    const [light, a, b] = labs[index].map(
      (channel, i) => channel + (labs[index + 1][i] - channel) * share,
    )
    return oklchToHex(
      light,
      Math.hypot(a, b),
      ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
    )
  }
}

/** The same color in more light or, below zero, in shade. */
export function lit(color: string, amount: number) {
  const [light, chroma, hue] = hexToOklch(color)
  return oklchToHex(
    clamp(light + amount, 0.03, 0.995),
    chroma * (amount > 0 ? 1 - amount * 0.9 : 1),
    hue,
  )
}

/** Paints from one side to the other through a few stops. */
export function sweep(
  ctx: Context,
  [x0, y0, x1, y1]: [number, number, number, number],
  stops: [number, string][],
) {
  const paint = ctx.createLinearGradient(x0, y0, x1, y1)
  for (const [place, color] of stops) paint.addColorStop(clamp(place), color)
  return paint
}

export function makeBench(
  ctx: Context,
  { colors, seed, depth }: { colors: string[]; seed: number; depth: number },
): Bench {
  let state = Math.floor(seed * 7919 + 1) >>> 0
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
  return {
    ctx,
    colors,
    seed,
    depth,
    random,
    at: blender(colors),
    shade({ blur, x = 0, y = 0, alpha = 0.4 }, draw) {
      // Shadows ignore the canvas scale, so they are scaled by hand.
      const { a, b } = ctx.getTransform()
      const scale = Math.hypot(a, b)
      ctx.save()
      ctx.shadowColor = `rgb(6 6 24 / ${clamp(alpha * depth)})`
      ctx.shadowBlur = blur * scale
      ctx.shadowOffsetX = x * scale
      ctx.shadowOffsetY = y * scale
      draw()
      ctx.restore()
    },
  }
}
