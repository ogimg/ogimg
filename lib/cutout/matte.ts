/** A picture as the browser hands it over: four bytes a pixel. */
export type Pixels = { data: Uint8ClampedArray; width: number; height: number }

/** How much of each pixel belongs to the subject, 0–1. */
export type Matte = Float32Array

const apart = (data: Uint8ClampedArray, a: number, color: number[]) =>
  Math.max(
    Math.abs(data[a] - color[0]),
    Math.abs(data[a + 1] - color[1]),
    Math.abs(data[a + 2] - color[2]),
  )

/** Whether a picture has an empty edge already, so there is nothing to cut. */
export function isCutOut({ data, width, height }: Pixels) {
  let clear = 0
  let count = 0
  const look = (at: number) => {
    count++
    if (data[at * 4 + 3] < 128) clear++
  }
  for (let x = 0; x < width; x++) {
    look(x)
    look((height - 1) * width + x)
  }
  for (let y = 0; y < height; y++) {
    look(y * width)
    look(y * width + width - 1)
  }
  return clear / count > 0.5
}

/**
 * The one color around a picture, if there is one: a logo on white, a product
 * in front of a plain wall. Photos have none.
 */
export function plainGround({ data, width, height }: Pixels) {
  const edge: number[] = []
  const step = Math.max(1, Math.floor((width + height) / 600))
  for (let x = 0; x < width; x += step)
    edge.push(x * 4, ((height - 1) * width + x) * 4)
  for (let y = 0; y < height; y += step)
    edge.push(y * width * 4, (y * width + width - 1) * 4)
  const middle = (channel: number) =>
    edge.map((at) => data[at + channel]).sort((a, b) => a - b)[edge.length >> 1]
  const color = [middle(0), middle(1), middle(2)]
  const same = edge.filter((at) => apart(data, at, color) <= 10).length
  return same / edge.length > 0.9 ? color : null
}

/**
 * Takes a plain color away from the outside in, so the same color inside the
 * subject stays. Soft edges keep their softness and lose the old color.
 */
export function cutGround(pixels: Pixels, color: number[]): Pixels {
  const { data, width, height } = pixels
  const size = width * height
  const outside = new Uint8Array(size)
  const queue = new Int32Array(size)
  let end = 0
  const visit = (at: number) => {
    if (outside[at] || apart(data, at * 4, color) > 18) return
    outside[at] = 1
    queue[end++] = at
  }
  for (let x = 0; x < width; x++) {
    visit(x)
    visit((height - 1) * width + x)
  }
  for (let y = 0; y < height; y++) {
    visit(y * width)
    visit(y * width + width - 1)
  }
  for (let i = 0; i < end; i++) {
    const at = queue[i]
    const x = at % width
    if (x > 0) visit(at - 1)
    if (x < width - 1) visit(at + 1)
    if (at >= width) visit(at - width)
    if (at < size - width) visit(at + width)
  }

  const out = new Uint8ClampedArray(data)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const at = y * width + x
      if (outside[at]) {
        out[at * 4 + 3] = 0
        continue
      }
      let touches = false
      let strongest = 0
      let from = at
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx
          const ny = y + dy
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue
          const near = ny * width + nx
          if (outside[near]) touches ||= Math.abs(dx) < 2 && Math.abs(dy) < 2
          else {
            const far = apart(data, near * 4, color)
            if (far > strongest) {
              strongest = far
              from = near
            }
          }
        }
      if (!touches || !strongest) continue
      // An edge pixel is part subject, part ground. Its share says how much.
      const share = Math.min(1, apart(data, at * 4, color) / strongest)
      for (let c = 0; c < 3; c++) out[at * 4 + c] = data[from * 4 + c]
      out[at * 4 + 3] = Math.round(share * data[at * 4 + 3])
    }
  return { data: out, width, height }
}

/** The mean around every point, in two passes whatever the reach. */
export function blurred(
  from: Matte,
  width: number,
  height: number,
  reach: number,
): Matte {
  const pass = (
    source: Matte,
    lines: number,
    length: number,
    jump: number,
    step: number,
  ) => {
    const to = new Float32Array(source.length)
    for (let l = 0; l < lines; l++) {
      const start = l * jump
      let sum = 0
      let count = 0
      for (let i = 0; i < Math.min(reach, length); i++) {
        sum += source[start + i * step]
        count++
      }
      for (let i = 0; i < length; i++) {
        if (i + reach < length) {
          sum += source[start + (i + reach) * step]
          count++
        }
        if (i - reach - 1 >= 0) {
          sum -= source[start + (i - reach - 1) * step]
          count--
        }
        to[start + i * step] = sum / count
      }
    }
    return to
  }
  return pass(pass(from, height, width, width, 1), width, height, 1, width)
}

/**
 * Pulls a soft matte onto the edges of the picture itself: a guided filter,
 * which follows the light and dark of the photo, then a little more contrast.
 */
export function sharpened(
  matte: Matte,
  { data, width, height }: Pixels,
  reach: number,
): Matte {
  const size = width * height
  const light = new Float32Array(size)
  for (let i = 0; i < size; i++)
    light[i] =
      (data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11) /
      255
  const mean = (values: Matte) => blurred(values, width, height, reach)
  const product = (a: Matte, b: Matte) => a.map((value, i) => value * b[i])
  const meanLight = mean(light)
  const meanMatte = mean(matte)
  const both = mean(product(light, matte))
  const square = mean(product(light, light))
  const slope = new Float32Array(size)
  const base = new Float32Array(size)
  for (let i = 0; i < size; i++) {
    const spread = square[i] - meanLight[i] * meanLight[i]
    slope[i] = (both[i] - meanLight[i] * meanMatte[i]) / (spread + 4e-4)
    base[i] = meanMatte[i] - slope[i] * meanLight[i]
  }
  const meanSlope = mean(slope)
  const meanBase = mean(base)
  const out = new Float32Array(size)
  for (let i = 0; i < size; i++) {
    const value = meanSlope[i] * light[i] + meanBase[i]
    const t = Math.min(1, Math.max(0, (value - 0.14) / 0.72))
    out[i] = t * t * (3 - 2 * t)
  }
  return out
}

/** Where the subject is, with some room around it, or null when nowhere. */
export function subjectBox(matte: Matte, width: number, height: number) {
  let [left, top, right, bottom] = [width, height, -1, -1]
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (matte[y * width + x] < 0.4) continue
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = y
    }
  if (right < 0) return null
  const room = Math.max(right - left, bottom - top) * 0.14 + 4
  const x = Math.max(0, Math.floor(left - room))
  const y = Math.max(0, Math.floor(top - room))
  return {
    x,
    y,
    width: Math.min(width, Math.ceil(right + room)) - x,
    height: Math.min(height, Math.ceil(bottom + room)) - y,
  }
}

/**
 * The colors of the subject alone, spread a little past its edge. A soft edge
 * is half background, and painted like this it loses that tint.
 */
export function subjectColors(
  { data, width, height }: Pixels,
  matte: Matte,
  reach: number,
) {
  const sure = matte.map((value) => (value > 0.94 ? value : 0))
  const weight = blurred(sure, width, height, reach)
  return [0, 1, 2].map((channel) => {
    const sum = blurred(
      sure.map((value, i) => value * data[i * 4 + channel]),
      width,
      height,
      reach,
    )
    return sum.map((value, i) =>
      weight[i] > 0.01 ? value / weight[i] : data[i * 4 + channel],
    )
  })
}
