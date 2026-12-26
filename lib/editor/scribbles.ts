import { luminance } from './color'
import type { ScribbleId } from './types'

type Scribble = {
  label: string
  kind: 'arrow' | 'mark'
  /** The part of the drawing that is used: left, top, width and height. */
  box: [number, number, number, number]
  /** Pen strokes, in the order a hand would make them. */
  strokes: string[]
}

/** The blue of a ballpoint pen, for notes on light backdrops. */
export const penBlue = '#213a94'

/** The pen that goes with an ink: blue on paper, white in the dark. */
export const penOn = (ink: string) => (luminance(ink) > 0.5 ? ink : penBlue)

/** Two quick strokes that meet at the tip. No hand makes them equal. */
function head(x: number, y: number, degrees: number, size = 9) {
  const barb = (turn: number, length: number) => {
    const angle = ((degrees + 180 + turn) * Math.PI) / 180
    const at = [x + Math.cos(angle) * length, y + Math.sin(angle) * length]
    return at.map((value) => value.toFixed(1)).join(' ')
  }
  return `M${barb(36, size)}L${x} ${y}L${barb(-33, size * 1.1)}`
}

/**
 * Things a hand would add with a pen. The first arrow is from chanhdai.com by
 * Nguyen Chanh Dai, MIT license, see THIRD_PARTY_NOTICES.md.
 */
export const scribbles: Record<ScribbleId, Scribble> = {
  swoop: {
    label: 'Swoop',
    kind: 'arrow',
    box: [11, 2, 26, 37],
    strokes: ['M34 4c1 15-5 26-21 30', 'M22 37l-9-3 7.5-8'],
  },
  hook: {
    label: 'Hook',
    kind: 'arrow',
    box: [2, 2, 40, 32],
    strokes: ['M5 4C5 19 17 28 39 24', head(39, 24, -12)],
  },
  loop: {
    label: 'Loop',
    kind: 'arrow',
    box: [1, 2, 60, 32],
    strokes: [
      'M3 27C17 32 34 27 33 14C32 3 19 4 20 14C21 26 42 30 58 17',
      head(58, 17, -40),
    ],
  },
  sway: {
    label: 'Sway',
    kind: 'arrow',
    box: [1, 1, 64, 28],
    strokes: ['M3 21C14 3 25 4 33 14S50 26 62 11', head(62, 11, -52)],
  },
  straight: {
    label: 'Straight',
    kind: 'arrow',
    box: [1, 1, 60, 18],
    strokes: ['M3 11C17 7 34 13 58 9', head(58, 9, -8)],
  },
  bend: {
    label: 'Bend',
    kind: 'arrow',
    box: [1, 1, 64, 28],
    strokes: ['M3 25C16 6 42 1 62 18', head(62, 18, 42)],
  },
  turn: {
    label: 'Turn back',
    kind: 'arrow',
    box: [2, 1, 44, 40],
    strokes: ['M6 4C2 28 13 39 25 37C37 35 41 22 38 6', head(38, 6, -101)],
  },
  coil: {
    label: 'Coil',
    kind: 'arrow',
    box: [1, 1, 72, 30],
    strokes: [
      'M3 20C10 29 21 24 20 13C19 4 11 7 14 16C18 28 35 26 35 13C34 4 26 7 29 16C33 27 52 27 69 12',
      head(69, 12, -42),
    ],
  },
  bolt: {
    label: 'Zigzag',
    kind: 'arrow',
    box: [1, 1, 62, 32],
    strokes: [
      'M3 8C10 12 17 18 24 25C27 18 30 11 34 5C42 11 51 19 59 28',
      head(59, 28, 48),
    ],
  },
  both: {
    label: 'Both ways',
    kind: 'arrow',
    box: [1, 1, 68, 26],
    strokes: [
      'M4 20C20 5 48 4 65 19',
      head(4, 20, 139, 8),
      head(65, 19, 42, 8),
    ],
  },
  circle: {
    label: 'Circle it',
    kind: 'mark',
    box: [1, 1, 84, 42],
    strokes: [
      'M60 6C38 0 8 4 4 20C1 36 34 42 58 38C84 34 88 14 66 7C56 4 42 4 31 7',
    ],
  },
  underline: {
    label: 'Underline',
    kind: 'mark',
    box: [1, 1, 84, 10],
    strokes: ['M3 7C24 3 54 3 83 6'],
  },
  double: {
    label: 'Double underline',
    kind: 'mark',
    box: [1, 1, 84, 18],
    strokes: ['M3 7C28 2 58 2 83 5C60 6 36 8 16 13C34 11 52 12 68 16'],
  },
  wave: {
    label: 'Wavy line',
    kind: 'mark',
    box: [1, 1, 84, 14],
    strokes: [
      'M3 9C7 2 12 2 15 8S23 14 27 7S36 2 39 8S47 14 51 7S60 2 63 8S72 13 83 5',
    ],
  },
  box: {
    label: 'Box it',
    kind: 'mark',
    box: [1, 1, 76, 44],
    strokes: [
      'M6 6C26 3 50 4 72 5C74 17 73 29 74 40C52 42 28 41 5 42C3 30 5 17 4 3',
    ],
  },
  cross: {
    label: 'Cross out',
    kind: 'mark',
    box: [1, 1, 36, 34],
    strokes: ['M5 4C14 13 24 23 34 32', 'M33 3C23 12 13 22 4 32'],
  },
  tick: {
    label: 'Tick',
    kind: 'mark',
    box: [1, 1, 38, 32],
    strokes: ['M3 18C7 21 10 25 13 30C18 19 26 10 37 3'],
  },
  burst: {
    label: 'Burst',
    kind: 'mark',
    box: [1, 1, 36, 34],
    strokes: [
      'M8 21C8 15 8 9 7 3',
      'M16 24C21 19 26 14 31 8',
      'M19 32C25 31 30 31 36 32',
    ],
  },
  star: {
    label: 'Star',
    kind: 'mark',
    box: [1, 1, 42, 40],
    strokes: [
      'M9 38C13 26 18 14 22 3C26 15 31 27 35 39C25 31 14 23 3 16C16 15 29 15 41 14C30 22 19 30 8 39',
    ],
  },
  heart: {
    label: 'Heart',
    kind: 'mark',
    box: [1, 1, 40, 36],
    strokes: [
      'M20 34C11 27 3 20 4 11C5 3 16 1 20 12C23 2 35 1 38 9C40 18 29 26 18 35',
    ],
  },
}

export const scribbleIds = Object.keys(scribbles) as ScribbleId[]
