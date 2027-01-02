import { hexToRgb, rgbToHex } from './color'

/**
 * OKLab keeps lightness even, so a blend of two strong colors stays strong
 * instead of turning grey halfway. The numbers are those of its maker, Björn
 * Ottosson, who gave them to everyone: https://bottosson.github.io/posts/oklab
 */
type Triple = [number, number, number]

const toLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4

const toGamma = (c: number) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055

export function hexToOklab(hex: string): Triple {
  const [r, g, b] = hexToRgb(hex).map((channel) => toLinear(channel / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function oklabToLinear([light, a, b]: Triple): Triple {
  const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

/** Lightness 0–1, chroma 0 to about 0.37, hue in degrees. */
export function hexToOklch(hex: string): Triple {
  const [light, a, b] = hexToOklab(hex)
  const hue = (Math.atan2(b, a) * 180) / Math.PI
  return [light, Math.hypot(a, b), (hue + 360) % 360]
}

const polar = (light: number, chroma: number, hue: number): Triple => {
  const turn = (hue * Math.PI) / 180
  return [light, chroma * Math.cos(turn), chroma * Math.sin(turn)]
}

/** A hair outside is still inside, or white and black would not count. */
const onScreen = (color: Triple) =>
  oklabToLinear(color).every((c) => c > -1e-4 && c < 1 + 1e-4)

/** The strongest chroma a screen can show for this lightness and hue. */
export function strongest(light: number, hue: number) {
  let low = 0
  let high = 0.4
  for (let halving = 0; halving < 16; halving++) {
    const middle = (low + high) / 2
    if (onScreen(polar(light, middle, hue))) low = middle
    else high = middle
  }
  return low
}

/** A color no screen can show gives up chroma, and keeps its hue and light. */
export function oklchToHex(light: number, chroma: number, hue: number) {
  const shown = onScreen(polar(light, chroma, hue))
    ? chroma
    : Math.min(chroma, strongest(light, hue))
  const linear = oklabToLinear(polar(light, shown, hue))
  return rgbToHex(linear.map((c) => toGamma(Math.max(0, c)) * 255))
}
