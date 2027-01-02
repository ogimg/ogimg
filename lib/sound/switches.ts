/**
 * The sound of one mechanical switch, worked out sample by sample. A key is a
 * small stem that slides, a cap that lands on a plate, and a case that rings
 * with it, so that is what is added up here. Nothing is recorded.
 */
export type Strike = {
  /** Down lands on the plate. Up is the lighter knock on the way back. */
  way: 'down' | 'up'
  /** Width in normal keys. Long keys are heavier, and sound it. */
  size: number
  /** Gives every key a voice of its own that stays the same. */
  seed: number
  /** Samples per second. */
  rate: number
}

/** Pitch in hertz, loudness, and how long it takes to fade, in seconds. */
type Mode = [pitch: number, level: number, fade: number]

/**
 * The plate and the case: a deep body with a hard clack above it. The clack
 * carries it on a laptop, whose speakers leave the body out.
 */
const landing: Mode[] = [
  [186, 0.42, 0.022],
  [292, 0.52, 0.017],
  [476, 0.6, 0.012],
  [830, 0.62, 0.0085],
  [1420, 0.66, 0.006],
  [2350, 0.56, 0.0042],
  [3700, 0.36, 0.0028],
  [5600, 0.18, 0.0018],
]

/** The stem against the top of its housing: small, hard and short. */
const returning: Mode[] = [
  [390, 0.4, 0.011],
  [720, 0.5, 0.008],
  [1520, 0.42, 0.005],
  [2850, 0.3, 0.0032],
  [4900, 0.16, 0.002],
]

/** The same numbers for the same seed, so a key never changes its voice. */
function randomFrom(seed: number) {
  let state = (seed * 2654435761) >>> 0 || 1
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    state >>>= 0
    return state / 4294967296
  }
}

/** One switch going down or coming up, between -1 and 1. */
export function strike({ way, size, seed, rate }: Strike) {
  const random = randomFrom(seed + (way === 'up' ? 97 : 0))
  const down = way === 'down'
  const heavy = Math.min(1, (size - 1) / 4)
  const samples = new Float32Array(Math.round(rate * (down ? 0.16 : 0.07)))

  const ring = (at: number, modes: Mode[], level: number) => {
    const first = Math.round(at * rate)
    for (const [pitch, part, fade] of modes) {
      const own = pitch * (1 - heavy * 0.3) * (0.95 + random() * 0.1)
      const turn = (2 * Math.PI * own) / rate
      const life = fade * (1 + heavy * 0.7) * rate
      for (let i = first; i < samples.length; i++) {
        const age = i - first
        samples[i] +=
          Math.sin(turn * age) * part * level * Math.exp(-age / life)
      }
    }
  }
  /** A short scrape of plastic. `soft` takes the hiss out of it. */
  const scrape = (at: number, fade: number, level: number, soft: number) => {
    const first = Math.round(at * rate)
    let last = 0
    for (let i = first; i < samples.length; i++) {
      last += (random() * 2 - 1 - last) * (1 - soft)
      samples[i] += last * level * Math.exp(-(i - first) / (fade * rate))
    }
  }

  if (down) {
    // The stem starts to slide, clicks, and the cap lands right after it.
    scrape(0, 0.0016, 0.34, 0.25)
    const lands = 0.0075 + random() * 0.002
    scrape(lands, 0.0036, 1.1, 0.35)
    ring(lands, landing, 0.62)
    // Long keys rest on a wire at each end, and one always lands late.
    if (size >= 1.75) {
      scrape(lands + 0.0065, 0.0026, 0.4, 0.4)
      ring(lands + 0.0065, landing.slice(2), 0.24)
    }
  } else {
    scrape(0, 0.0022, 0.5, 0.35)
    ring(0.0006, returning, 0.42)
  }

  let peak = 0
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
  const level = (down ? 0.9 : 0.36) / (peak || 1)
  // The last few samples close softly, so the end is never a click.
  const close = Math.round(rate * 0.004)
  for (let i = 0; i < samples.length; i++)
    samples[i] *= level * Math.min(1, (samples.length - 1 - i) / close)
  return samples
}
