const fract = (value: number) => value - Math.floor(value)

function hash(x: number, y: number) {
  let px = fract(x * 123.34)
  let py = fract(y * 345.45)
  const shift = px * (px + 34.345) + py * (py + 34.345)
  px += shift
  py += shift
  return fract(px * py)
}

const ease = (t: number) => t * t * (3 - 2 * t)

/** Smooth value noise, 0–1. */
export function noise(x: number, y: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = ease(x - ix)
  const fy = ease(y - iy)
  const top = hash(ix, iy) * (1 - fx) + hash(ix + 1, iy) * fx
  const bottom = hash(ix, iy + 1) * (1 - fx) + hash(ix + 1, iy + 1) * fx
  return top * (1 - fy) + bottom * fy
}

/** Layered value noise, roughly 0–1. */
export function fbm(x: number, y: number, octaves = 5) {
  let sum = 0
  let gain = 0.5
  let px = x
  let py = y
  for (let i = 0; i < octaves; i++) {
    sum += gain * noise(px, py)
    const nx = 1.6 * px + 1.2 * py
    py = -1.2 * px + 1.6 * py
    px = nx
    gain *= 0.5
  }
  return sum
}

export const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
