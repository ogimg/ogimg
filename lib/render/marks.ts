import type { MarkId } from '../editor/types'
import type { Context } from './surface'

type Mark = {
  label: string
  /** Paths on a 24 × 24 grid. */
  paths: string[]
  mode: 'fill' | 'stroke' | 'evenodd'
}

const petals = Array.from({ length: 6 }, (_, i) => {
  const angle = (i * Math.PI) / 6
  const dx = Math.cos(angle)
  const dy = Math.sin(angle)
  const point = (along: number, side: number) =>
    `${(12 + dx * along - dy * side).toFixed(2)} ${(12 + dy * along + dx * side).toFixed(2)}`
  return `M${point(-10, -1.3)}L${point(10, -1.3)}L${point(10, 1.3)}L${point(-10, 1.3)}Z`
})

/** Three tall rings, side by side and leaning. */
const rings = [-2.7, 0, 2.7].map(
  (shift) =>
    `M${4.6 + shift} ${19.4 + shift}a5.6 10.5 45 1 1 14.8-14.8a5.6 10.5 45 1 1-14.8 14.8Z`,
)

export const marks: Record<MarkId, Mark> = {
  ring: {
    label: 'Ring',
    mode: 'evenodd',
    paths: [
      'M12 1a11 11 0 1 1 0 22a11 11 0 0 1 0-22ZM10.6 7.2a3.4 3.4 0 0 0-3.4 3.4v2.8a3.4 3.4 0 0 0 3.4 3.4h2.8a3.4 3.4 0 0 0 3.4-3.4v-2.8a3.4 3.4 0 0 0-3.4-3.4Z',
    ],
  },
  peak: {
    label: 'Peak',
    mode: 'fill',
    paths: ['M1 20 9.4 4.5l3.2 5.8L7.6 20ZM10.2 20l5.2-9.4L22.8 20Z'],
  },
  bloom: { label: 'Bloom', mode: 'fill', paths: petals },
  orbit: {
    label: 'Orbit',
    mode: 'stroke',
    paths: rings,
  },
  layers: {
    label: 'Layers',
    mode: 'fill',
    paths: [
      'M12 2 23 8 12 14 1 8Z',
      'M3.4 11.3 12 16l8.6-4.7L23 12.6 12 18.6 1 12.6Z',
      'M3.4 15.9 12 20.6l8.6-4.7L23 17.2 12 23.2 1 17.2Z',
    ],
  },
  star: {
    label: 'Star',
    mode: 'fill',
    paths: [
      'M12 1.8l3.15 6.65 7.15.95-5.25 5.05 1.3 7.25L12 18.2l-6.35 3.5 1.3-7.25L1.7 9.4l7.15-.95Z',
    ],
  },
  spark: {
    label: 'Spark',
    mode: 'fill',
    paths: [
      'M12 1c.9 6.3 3.7 9.6 11 11-7.3 1.4-10.1 4.7-11 11-.9-6.3-3.7-9.6-11-11 7.3-1.4 10.1-4.7 11-11Z',
    ],
  },
  bolt: {
    label: 'Bolt',
    mode: 'fill',
    paths: ['M13.8 1 3.5 13.6h6.7L9 23l11.5-13.6h-7.2Z'],
  },
  heart: {
    label: 'Heart',
    mode: 'fill',
    paths: [
      'M12 21.5C5.5 16.6 1.5 13 1.5 8.3A5.6 5.6 0 0 1 12 5.5a5.6 5.6 0 0 1 10.5 2.8c0 4.7-4 8.3-10.5 13.2Z',
    ],
  },
  check: {
    label: 'Check',
    mode: 'evenodd',
    paths: [
      'M12 1a11 11 0 1 1 0 22a11 11 0 0 1 0-22ZM6.3 12.3l1.7-1.7 2.9 2.9 5.5-5.7 1.7 1.7-7.2 7.5Z',
    ],
  },
  cursor: {
    label: 'Cursor',
    mode: 'fill',
    paths: ['M3 2.3 21.5 10l-7.7 2.9L10.6 21Z'],
  },
  play: {
    label: 'Play',
    mode: 'evenodd',
    paths: ['M12 1a11 11 0 1 1 0 22a11 11 0 0 1 0-22ZM9.3 7v10l8-5Z'],
  },
  command: {
    label: 'Command',
    mode: 'stroke',
    paths: [
      'M9 9h6v6H9ZM9 9H6.2A3.2 3.2 0 1 1 9 6.2ZM15 9V6.2A3.2 3.2 0 1 1 17.8 9ZM15 15h2.8A3.2 3.2 0 1 1 15 17.8ZM9 15v2.8A3.2 3.2 0 1 1 6.2 15Z',
    ],
  },
  code: {
    label: 'Code',
    mode: 'stroke',
    paths: ['M8 6 2 12l6 6', 'M16 6l6 6-6 6'],
  },
  terminal: {
    label: 'Terminal',
    mode: 'stroke',
    paths: ['M4 5l7 7-7 7', 'M12.5 19H21'],
  },
  github: {
    label: 'GitHub',
    mode: 'fill',
    paths: [
      'M12 1.2A11 11 0 0 0 8.52 22.64c.55.1.75-.24.75-.53v-1.87c-3.06.67-3.71-1.47-3.71-1.47-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.68 2.57 1.2 3.2.91.1-.71.38-1.2.7-1.47-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .92-.3 3.02 1.12a10.5 10.5 0 0 1 5.5 0c2.1-1.42 3.02-1.12 3.02-1.12.6 1.51.22 2.63.11 2.91.7.77 1.13 1.75 1.13 2.95 0 4.23-2.58 5.16-5.03 5.43.4.34.75 1.01.75 2.04v3.02c0 .29.2.64.76.53A11 11 0 0 0 12 1.2Z',
    ],
  },
  globe: {
    label: 'Globe',
    mode: 'stroke',
    paths: [
      'M12 2a10 10 0 1 1 0 20a10 10 0 0 1 0-20Z',
      'M2 12h20',
      'M12 2c2.7 2.8 4 6.2 4 10s-1.3 7.2-4 10c-2.7-2.8-4-6.2-4-10s1.3-7.2 4-10Z',
    ],
  },
  arrow: {
    label: 'Arrow',
    mode: 'stroke',
    paths: ['M5 19 19 5', 'M8 5h11v11'],
  },
}

export const markIds = Object.keys(marks) as MarkId[]

export function drawMark(
  ctx: Context,
  id: MarkId,
  width: number,
  height: number,
  color: string,
) {
  const { paths, mode } = marks[id]
  ctx.save()
  ctx.translate(-width / 2, -height / 2)
  ctx.scale(width / 24, height / 24)
  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const path of paths) {
    const shape = new Path2D(path)
    if (mode === 'stroke') ctx.stroke(shape)
    else ctx.fill(shape, mode === 'evenodd' ? 'evenodd' : 'nonzero')
  }
  ctx.restore()
}
