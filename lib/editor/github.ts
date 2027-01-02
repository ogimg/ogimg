import { createMark, createShape, createText } from './create'
import type { Layer, MarkId, TextLayer } from './types'

/** GitHub's own colors for what was added, removed and merged. */
export const tones = {
  light: {
    ink: '#1f2328',
    quiet: '#59636e',
    line: '#d1d9e0',
    added: '#1a7f37',
    removed: '#cf222e',
    merged: '#8250df',
    link: '#0969da',
    tint: '#ddf4ff',
    off: '#e4e8ec',
    levels: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
  },
  dark: {
    ink: '#f0f6fc',
    quiet: '#9198a1',
    line: '#30363d',
    added: '#3fb950',
    removed: '#f85149',
    merged: '#8957e5',
    link: '#58a6ff',
    tint: '#14253d',
    off: '#2a313c',
    levels: ['#1b2129', '#0e4429', '#006d32', '#26a641', '#39d353'],
  },
}
export type Tone = (typeof tones)['light']

/** How wide the characters of a count are, in shares of its size. */
const advances: Record<string, number> = {
  '0': 0.683,
  '1': 0.427,
  '2': 0.642,
  '3': 0.637,
  '4': 0.643,
  '5': 0.656,
  '6': 0.615,
  '7': 0.538,
  '8': 0.644,
  '9': 0.618,
  ',': 0.225,
  '+': 0.566,
  '−': 0.536,
}
const widthOf = (value: string, size: number) =>
  [...value].reduce((sum, char) => sum + (advances[char] ?? 0.6) - 0.02, 0) *
  size

const line = (
  value: string,
  x: number,
  middle: number,
  size: number,
  color: string,
  patch: Partial<TextLayer> = {},
) =>
  createText({
    text: value,
    name: value,
    x,
    y: middle - (size * 1.3) / 2,
    size,
    color,
    font: 'geist',
    weight: 500,
    tracking: -0.02,
    lineHeight: 1.3,
    ...patch,
  })

const sign = (
  mark: MarkId,
  x: number,
  middle: number,
  size: number,
  color: string,
) => createMark({ mark, x, y: middle, width: size, height: size, color })

/** Five squares, green for what was added and red for what was removed. */
export function squares(
  x: number,
  middle: number,
  size: number,
  [added, removed]: [number, number],
  tone: Tone,
) {
  return Array.from({ length: 5 }, (_, i) =>
    createShape({
      name: 'Square',
      x: x + size / 2 + i * size * 1.2,
      y: middle,
      width: size,
      height: size,
      radius: size * 0.24,
      fill:
        i < added ? tone.added : i < added + removed ? tone.removed : tone.off,
    }),
  )
}

type Piece = { layers: Layer[]; width: number }

/** What was added and what was removed. */
export function counts(
  x: number,
  middle: number,
  size: number,
  tone: Tone,
  added = '+1,204',
  removed = '−318',
): Piece {
  const style = { weight: 600, tracking: -0.02 }
  const second = x + widthOf(added, size) + size * 0.34
  return {
    layers: [
      line(added, x, middle, size, tone.added, style),
      line(removed, second, middle, size, tone.removed, style),
    ],
    width: second + widthOf(removed, size) - x,
  }
}

/** Those counts with their five squares, from the left or the right edge. */
export function diff(
  x: number,
  middle: number,
  size: number,
  tone: Tone,
  align: 'left' | 'right' = 'left',
): Piece {
  const square = size * 0.62
  const count = counts(0, middle, size, tone).width + size * 0.5
  const width = count + square * 5.8
  const left = align === 'left' ? x : x - width
  return {
    layers: [
      ...counts(left, middle, size, tone).layers,
      ...squares(left + count, middle, square, [4, 1], tone),
    ],
    width,
  }
}

/** The name of a branch on its blue label. Every letter is as wide. */
export function branch(
  name: string,
  x: number,
  middle: number,
  size: number,
  tone: Tone,
): Piece {
  const width = name.length * 0.6 * size + size * 1.3
  return {
    layers: [
      createShape({
        name: 'Branch',
        x: x + width / 2,
        y: middle,
        width,
        height: size * 1.78,
        radius: size * 0.5,
        fill: tone.tint,
      }),
      line(name, x + width / 2, middle, size, tone.link, {
        font: 'mono',
        tracking: 0,
        align: 'center',
      }),
    ],
    width,
  }
}

/** Where a pull request goes, and where it comes from. */
export function branches(
  x: number,
  middle: number,
  size: number,
  tone: Tone,
  into = 'main',
  from = 'staging',
): Piece {
  const first = branch(into, x, middle, size, tone)
  const gap = size * 1.9
  const second = branch(from, x + first.width + gap, middle, size, tone)
  const center = x + first.width + gap / 2
  return {
    layers: [
      ...first.layers,
      // One stroke with a head, so it points at the branch it goes into.
      createShape({
        shape: 'arrow',
        name: 'Arrow',
        x: center,
        y: middle,
        width: size * 0.92,
        height: size * 0.12,
        stroke: tone.quiet,
        strokeWidth: size * 0.1,
        rotation: 180,
      }),
      ...second.layers,
    ],
    width: first.width + gap + second.width,
  }
}

/** A state on a round label: open, merged or closed. */
export function state(
  name: string,
  mark: MarkId,
  x: number,
  middle: number,
  size: number,
  fill: string,
  width: number,
): Layer[] {
  const height = size * 1.9
  return [
    createShape({
      name: 'State',
      x: x + width / 2,
      y: middle,
      width,
      height,
      radius: height / 2,
      fill,
    }),
    sign(mark, x + size * 1.3, middle, size * 0.94, '#ffffff'),
    line(name, x + size * 2.1, middle, size, '#ffffff'),
  ]
}

/** Days as squares, in columns of a week. The same days every time. */
export function contributions(
  x: number,
  y: number,
  weeks: number,
  size: number,
  tone: Tone,
) {
  const step = size * 1.26
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const week = Math.floor(i / 7)
    const day = i % 7
    const luck = Math.sin(i * 12.9898 + 4) * 43758.5453
    const mood = 1.9 + Math.sin(week * 0.55) * 1.2 + Math.sin(week * 0.17)
    // Weekends are quieter.
    const level =
      mood * (day === 0 || day === 6 ? 0.45 : 1) +
      (luck - Math.floor(luck)) * 2.2 -
      1
    return createShape({
      name: 'Day',
      x: x + size / 2 + week * step,
      y: y + size / 2 + day * step,
      width: size,
      height: size,
      radius: size * 0.22,
      fill: tone.levels[Math.max(0, Math.min(4, Math.round(level)))],
    })
  })
}
