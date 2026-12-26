/**
 * Every pack is a small recipe of tones and bursts of noise. Nothing is
 * recorded or downloaded, so a sound answers the press that caused it.
 */
export type Sound =
  | 'tick'
  | 'select'
  | 'add'
  | 'remove'
  | 'snap'
  | 'toggle'
  | 'success'

export type Voice = {
  /** The pitch it starts and ends on, in hertz. */
  from: number
  to: number
  /** How long it rings, in seconds. */
  time: number
  volume: number
  /** `noise` is a filtered hiss. It makes clicks, taps and paper. */
  type?: OscillatorType | 'noise'
  /** How narrow the noise is. High values sound like a struck object. */
  focus?: number
  delay?: number
}

type Recipe = Record<Sound, Voice[]>

const tone = (
  from: number,
  to: number,
  time: number,
  volume: number,
  rest: Partial<Voice> = {},
): Voice => ({ from, to, time, volume, ...rest })

const hiss = (
  from: number,
  to: number,
  time: number,
  volume: number,
  focus = 1,
  delay = 0,
): Voice => ({ from, to, time, volume, type: 'noise', focus, delay })

/** Round blips with a quick glide. */
const soft: Recipe = {
  tick: [tone(1900, 1500, 0.018, 0.035)],
  select: [tone(720, 940, 0.05, 0.06)],
  add: [
    tone(420, 640, 0.07, 0.08),
    tone(840, 1180, 0.06, 0.04, { delay: 0.045 }),
  ],
  remove: [tone(520, 210, 0.09, 0.07)],
  snap: [tone(1300, 1250, 0.012, 0.045, { type: 'triangle' })],
  toggle: [tone(980, 660, 0.035, 0.05, { type: 'triangle' })],
  success: [
    tone(660, 660, 0.1, 0.06),
    tone(880, 880, 0.11, 0.06, { delay: 0.08 }),
    tone(1320, 1320, 0.2, 0.05, { delay: 0.16 }),
  ],
}

/** A key going down, and a lighter one coming back up. */
const press = (pitch: number, delay = 0): Voice[] => [
  hiss(pitch, pitch * 0.7, 0.012, 0.34, 1.6, delay),
  tone(190, 90, 0.03, 0.12, { type: 'triangle', delay }),
]
const release = (pitch: number, delay: number) =>
  hiss(pitch, pitch * 0.9, 0.008, 0.14, 2, delay)

const keys: Recipe = {
  tick: [hiss(5200, 4200, 0.006, 0.09, 2)],
  select: [...press(3200), release(4600, 0.05)],
  add: [...press(2400), ...press(3400, 0.07), release(4800, 0.12)],
  remove: [...press(1500), release(2200, 0.07)],
  snap: [hiss(4200, 3600, 0.007, 0.2, 3)],
  toggle: [...press(2800), release(4200, 0.04)],
  success: [
    ...press(2600),
    ...press(3000, 0.075),
    ...press(3600, 0.15),
    tone(1180, 1180, 0.26, 0.045, { delay: 0.16 }),
  ],
}

/** A wooden bar: one clear note over a short knock. */
const bar = (pitch: number, time: number, volume: number, delay = 0) => [
  tone(pitch, pitch * 0.995, time, volume, { delay }),
  tone(pitch * 3.9, pitch * 3.8, time * 0.25, volume * 0.35, { delay }),
  hiss(pitch * 2.2, pitch * 2, 0.008, volume * 0.9, 1.2, delay),
]

const wood: Recipe = {
  tick: bar(1568, 0.02, 0.025),
  select: bar(784, 0.09, 0.075),
  add: [...bar(523, 0.12, 0.08), ...bar(784, 0.14, 0.07, 0.07)],
  remove: [...bar(523, 0.09, 0.07), ...bar(349, 0.13, 0.08, 0.06)],
  snap: bar(1175, 0.03, 0.045),
  toggle: bar(659, 0.07, 0.065),
  success: [
    ...bar(523, 0.12, 0.07),
    ...bar(659, 0.12, 0.07, 0.08),
    ...bar(784, 0.12, 0.07, 0.16),
    ...bar(1047, 0.28, 0.075, 0.24),
  ],
}

/** A rim that rings on. Two partials that are not quite in tune. */
const rim = (pitch: number, time: number, volume: number, delay = 0) => [
  tone(pitch, pitch, time, volume, { delay }),
  tone(pitch * 2.76, pitch * 2.76, time * 0.55, volume * 0.4, { delay }),
  tone(pitch * 5.4, pitch * 5.4, time * 0.2, volume * 0.18, { delay }),
]

const glass: Recipe = {
  tick: rim(3100, 0.03, 0.014),
  select: rim(1568, 0.22, 0.035),
  add: [...rim(1175, 0.24, 0.035), ...rim(1760, 0.3, 0.03, 0.06)],
  remove: [...rim(1397, 0.16, 0.03), ...rim(932, 0.24, 0.035, 0.06)],
  snap: rim(2637, 0.06, 0.02),
  toggle: rim(1319, 0.16, 0.03),
  success: [
    ...rim(1175, 0.3, 0.03),
    ...rim(1568, 0.34, 0.03, 0.09),
    ...rim(2349, 0.6, 0.028, 0.18),
  ],
}

const bubble: Recipe = {
  tick: [tone(700, 1100, 0.016, 0.03)],
  select: [tone(340, 860, 0.06, 0.09)],
  add: [
    tone(260, 700, 0.07, 0.09),
    tone(420, 1250, 0.07, 0.07, { delay: 0.075 }),
  ],
  remove: [tone(760, 190, 0.11, 0.09)],
  snap: [tone(560, 980, 0.022, 0.06)],
  toggle: [tone(460, 760, 0.045, 0.08)],
  success: [
    tone(300, 640, 0.07, 0.08),
    tone(400, 860, 0.07, 0.08, { delay: 0.08 }),
    tone(520, 1180, 0.07, 0.08, { delay: 0.16 }),
    tone(700, 1700, 0.1, 0.06, { delay: 0.24 }),
  ],
}

const beep = (pitch: number, time: number, delay = 0, volume = 0.026) =>
  tone(pitch, pitch, time, volume, { type: 'square', delay })

const pixel: Recipe = {
  tick: [beep(1976, 0.008, 0, 0.012)],
  select: [beep(659, 0.028), beep(988, 0.04, 0.034)],
  add: [beep(523, 0.03), beep(784, 0.03, 0.036), beep(1047, 0.05, 0.072)],
  remove: [beep(523, 0.036), beep(392, 0.036, 0.042), beep(262, 0.06, 0.084)],
  snap: [beep(1319, 0.012, 0, 0.018)],
  toggle: [beep(784, 0.024), beep(587, 0.03, 0.03)],
  success: [
    beep(784, 0.05),
    beep(988, 0.05, 0.065),
    beep(1175, 0.05, 0.13),
    beep(1568, 0.16, 0.195),
  ],
}

export const soundPacks = {
  soft: { label: 'Soft', note: 'Round and quick', recipe: soft },
  keys: { label: 'Keys', note: 'A good keyboard', recipe: keys },
  wood: { label: 'Wood', note: 'Small wooden bars', recipe: wood },
  glass: { label: 'Glass', note: 'A rim that rings', recipe: glass },
  bubble: { label: 'Bubble', note: 'Light and springy', recipe: bubble },
  pixel: { label: 'Pixel', note: 'An old console', recipe: pixel },
}

export type SoundPack = keyof typeof soundPacks
export const soundPackIds = Object.keys(soundPacks) as SoundPack[]
