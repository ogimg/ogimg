import { type Sound, type SoundPack, soundPacks, type Voice } from './packs'
import { strike } from './switches'

export { type SoundPack, soundPackIds, soundPacks } from './packs'

export type SoundChoice = {
  /** Silent until the person picks one. */
  pack: SoundPack | 'off'
  /** From 0 to 100. */
  volume: number
}

const storageKey = 'ogimg:sound'
/** Before there were packs, sound was only on or off. */
const oldKey = 'ogimg:muted'

export const silent: SoundChoice = { pack: 'off', volume: 70 }

/** Reads a stored choice and ignores anything it does not know. */
export function parseChoice(
  stored: string | null,
  old: string | null,
): SoundChoice {
  if (!stored) return old === 'no' ? { ...silent, pack: 'soft' } : silent
  try {
    const { pack, volume } = JSON.parse(stored)
    return {
      pack: Object.hasOwn(soundPacks, pack) ? pack : 'off',
      volume: volume >= 0 && volume <= 100 ? volume : silent.volume,
    }
  } catch {
    return silent
  }
}

const listeners = new Set<() => void>()
let context: AudioContext | undefined
let hissing: AudioBuffer | undefined
let recording: HTMLAudioElement | undefined
let choice: SoundChoice | undefined
let lastPlayed = 0

export function getSound(): SoundChoice {
  if (choice) return choice
  try {
    const { localStorage: store } = window
    choice = parseChoice(store.getItem(storageKey), store.getItem(oldKey))
  } catch {
    choice = silent
  }
  return choice
}

export function setSound(patch: Partial<SoundChoice>) {
  choice = { ...getSound(), ...patch }
  try {
    localStorage.setItem(storageKey, JSON.stringify(choice))
  } catch {
    // Private browsing can block storage. The choice still holds for the visit.
  }
  for (const listener of listeners) listener()
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Half a second of white noise, made once and shared by every burst. */
function noiseBuffer(audio: AudioContext) {
  if (hissing) return hissing
  hissing = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate)
  const samples = hissing.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  return hissing
}

function glide(pitch: AudioParam, voice: Voice, start: number) {
  pitch.setValueAtTime(voice.from, start)
  pitch.exponentialRampToValueAtTime(voice.to, start + voice.time)
}

function playVoice(audio: AudioContext, voice: Voice, loudness: number) {
  const { time, volume, type = 'sine', focus = 1, delay = 0 } = voice
  const start = audio.currentTime + delay
  const end = start + time + 0.05
  const gain = audio.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume * loudness, start + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + time + 0.03)
  gain.connect(audio.destination)
  if (type === 'noise') {
    const source = audio.createBufferSource()
    const filter = audio.createBiquadFilter()
    source.buffer = noiseBuffer(audio)
    filter.type = 'bandpass'
    filter.Q.value = focus
    glide(filter.frequency, voice, start)
    source.connect(filter).connect(gain)
    source.start(start)
    source.stop(end)
    return
  }
  const oscillator = audio.createOscillator()
  oscillator.type = type
  glide(oscillator.frequency, voice, start)
  oscillator.connect(gain)
  oscillator.start(start)
  oscillator.stop(end)
}

/** Loudness follows the ear: half of the slider sounds like half as loud. */
const loudnessOf = (volume: number) => (volume / silent.volume) ** 1.6

/** Wakes the audio up. Browsers keep it asleep until the first press. */
function openAudio() {
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

const switches = new Map<string, AudioBuffer>()

type KeyStroke = {
  way: 'down' | 'up'
  size: number
  seed: number
  side: number
  /** In seconds, for keys that are pressed together. */
  delay?: number
}

/**
 * One key of the keyboard on the page. A keyboard that is pressed is expected
 * to sound, so it does not wait for a sound pack. The volume still counts.
 */
export function playKey({ way, size, seed, side, delay = 0 }: KeyStroke) {
  const { volume } = getSound()
  if (volume === 0) return
  try {
    const audio = openAudio()
    const name = `${way} ${seed}`
    let buffer = switches.get(name)
    if (!buffer) {
      const samples = strike({ way, size, seed, rate: audio.sampleRate })
      buffer = audio.createBuffer(1, samples.length, audio.sampleRate)
      buffer.getChannelData(0).set(samples)
      switches.set(name, buffer)
    }
    const source = audio.createBufferSource()
    const gain = audio.createGain()
    const place = audio.createStereoPanner()
    source.buffer = buffer
    // No finger lands twice in quite the same way.
    source.playbackRate.value = 0.98 + Math.random() * 0.04
    gain.gain.value = 0.5 * loudnessOf(volume) * (0.86 + Math.random() * 0.14)
    place.pan.value = side * 0.35
    source.connect(gain).connect(place).connect(audio.destination)
    source.start(audio.currentTime + delay)
  } catch {
    // Sound is optional. The key still moves.
  }
}

/** Confirms something the person did. Silent until they choose a pack. */
export function playSound(sound: Sound | 'theme') {
  const { pack, volume } = getSound()
  if (pack === 'off' || volume === 0) return
  if (sound === 'theme') {
    recording ??= new Audio('/sounds/theme-toggle.mp3')
    recording.volume = Math.min(1, 0.4 * loudnessOf(volume))
    recording.currentTime = 0
    recording.play().catch(() => {})
    return
  }
  // Dragging a slider fires quickly, so ticks are kept a few frames apart.
  const now = performance.now()
  if (sound === 'tick' && now - lastPlayed < 38) return
  lastPlayed = now
  try {
    const audio = openAudio()
    for (const voice of soundPacks[pack].recipe[sound])
      playVoice(audio, voice, loudnessOf(volume))
  } catch {
    // Sound is optional. Never let it interrupt an edit.
  }
}
