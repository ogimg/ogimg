/**
 * Interface sounds are synthesized, so there is nothing to download and no
 * delay on the first press. The theme switch keeps its original recording.
 */
export type Sound =
  | 'tick'
  | 'select'
  | 'add'
  | 'remove'
  | 'snap'
  | 'toggle'
  | 'success'
  | 'theme'

type Tone = {
  from: number
  to: number
  time: number
  volume: number
  type?: OscillatorType
  delay?: number
}

const tones: Record<Exclude<Sound, 'theme'>, Tone[]> = {
  tick: [{ from: 1900, to: 1500, time: 0.018, volume: 0.035 }],
  select: [{ from: 720, to: 940, time: 0.05, volume: 0.06 }],
  add: [
    { from: 420, to: 640, time: 0.07, volume: 0.08 },
    { from: 840, to: 1180, time: 0.06, volume: 0.04, delay: 0.045 },
  ],
  remove: [{ from: 520, to: 210, time: 0.09, volume: 0.07 }],
  snap: [
    { from: 1300, to: 1250, time: 0.012, volume: 0.045, type: 'triangle' },
  ],
  toggle: [{ from: 980, to: 660, time: 0.035, volume: 0.05, type: 'triangle' }],
  success: [
    { from: 660, to: 660, time: 0.1, volume: 0.06 },
    { from: 880, to: 880, time: 0.11, volume: 0.06, delay: 0.08 },
    { from: 1320, to: 1320, time: 0.2, volume: 0.05, delay: 0.16 },
  ],
}

const storageKey = 'ogimg:muted'
const listeners = new Set<() => void>()
let context: AudioContext | undefined
let recording: HTMLAudioElement | undefined
let muted: boolean | undefined
let lastPlayed = 0

export function isMuted() {
  if (muted === undefined) {
    try {
      muted = localStorage.getItem(storageKey) === 'yes'
    } catch {
      muted = false
    }
  }
  return muted
}

export function setMuted(value: boolean) {
  muted = value
  try {
    localStorage.setItem(storageKey, value ? 'yes' : 'no')
  } catch {
    // Private browsing can block storage. The choice still holds for the visit.
  }
  for (const listener of listeners) listener()
}

export function subscribeMuted(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function playTone(audio: AudioContext, tone: Tone) {
  const start = audio.currentTime + (tone.delay ?? 0)
  const oscillator = audio.createOscillator()
  const gain = audio.createGain()
  oscillator.type = tone.type ?? 'sine'
  oscillator.frequency.setValueAtTime(tone.from, start)
  oscillator.frequency.exponentialRampToValueAtTime(tone.to, start + tone.time)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(tone.volume, start + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.time + 0.03)
  oscillator.connect(gain).connect(audio.destination)
  oscillator.start(start)
  oscillator.stop(start + tone.time + 0.05)
}

export function playSound(sound: Sound) {
  if (isMuted()) return
  if (sound === 'theme') {
    recording ??= new Audio('/sounds/theme-toggle.mp3')
    recording.volume = 0.4
    recording.currentTime = 0
    recording.play().catch(() => {})
    return
  }
  // Dragging a slider fires quickly, so ticks are kept a few frames apart.
  const now = performance.now()
  if (sound === 'tick' && now - lastPlayed < 38) return
  lastPlayed = now
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume()
    for (const tone of tones[sound]) playTone(context, tone)
  } catch {
    // Sound is optional. Never let it interrupt an edit.
  }
}
