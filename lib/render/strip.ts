import { hexToOklab } from '../editor/oklab'

/** Colors in the strip, from one end to the other. */
export const stripLength = 1024

/**
 * How fast a channel changes at a color: the slower of its two sides counts
 * most, and a peak is flat. So the curve never goes past a color and back.
 */
function slopeAt(before: number, after: number) {
  if (before * after <= 0) return 0
  return (2 * before * after) / (before + after)
}

/** One channel as a smooth curve that goes through every color. */
function curve(values: number[], closed: boolean) {
  const last = values.length - 1
  const at = (i: number) =>
    values[closed ? (i + values.length) % values.length : i]
  const step = (i: number) => at(i + 1) - at(i)
  const slopes = values.map((_, i) => {
    if (closed) return slopeAt(step(i - 1), step(i))
    if (i === 0) return step(0)
    return i === last ? step(last - 1) : slopeAt(step(i - 1), step(i))
  })
  return (t: number) => {
    const along = t * (closed ? values.length : last)
    const i = Math.min(Math.floor(along), closed ? last : last - 1)
    const x = along - i
    const [from, to] = [at(i), at(i + 1)]
    const [out, into] = [slopes[i], slopes[(i + 1) % values.length]]
    // A cubic that starts and ends at both colors, with both slopes.
    const bow = out + into - 2 * (to - from)
    return from + x * (out + x * (3 * (to - from) - 2 * out - into + x * bow))
  }
}

/**
 * Two rows of color in OKLab: from the first to the last, and around to the
 * first again. Mixed once here, so a shader only has to look a color up.
 */
export function colorStrip(stops: string[]) {
  const colors = stops.map(hexToOklab)
  const strip = new Float32Array(stripLength * 2 * 4)
  for (const row of [0, 1])
    for (let channel = 0; channel < 3; channel++) {
      const values = colors.map((color) => color[channel])
      const value = curve(values, row === 1)
      for (let i = 0; i < stripLength; i++) {
        const t = row ? (i + 0.5) / stripLength : i / (stripLength - 1)
        strip[(row * stripLength + i) * 4 + channel] = value(t)
      }
    }
  return strip
}
