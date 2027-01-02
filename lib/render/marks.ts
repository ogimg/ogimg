import type { MarkId } from '../editor/types'
import { mark } from '../site/mark'
import type { Context } from './surface'

type Mark = {
  label: string
  /** Paths on a 24 × 24 grid, unless `grid` says otherwise. */
  paths: string[]
  grid?: number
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

/** A small ring, for the commits that lines run between. */
const dot = (x: number, y: number, r = 2.7) =>
  `M${x} ${y - r}a${r} ${r} 0 1 1 0 ${r * 2}a${r} ${r} 0 0 1 0-${r * 2}Z`

export const marks: Record<MarkId, Mark> = {
  ogimg: {
    label: 'ogimg',
    mode: 'fill',
    paths: [mark.shape],
    grid: mark.grid,
  },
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
  quote: {
    label: 'Quote',
    mode: 'fill',
    paths: [
      'M10.4 5.2C5.6 6.4 2 10 2 14.6 2 17.3 3.9 19 6.2 19c2.2 0 3.9-1.6 3.9-3.8 0-2.1-1.5-3.6-3.5-3.6-.4 0-.8.1-1 .1.5-2 2.4-3.7 5-4.6ZM21.4 5.2C16.6 6.4 13 10 13 14.6c0 2.7 1.9 4.4 4.2 4.4 2.2 0 3.9-1.6 3.9-3.8 0-2.1-1.5-3.6-3.5-3.6-.4 0-.8.1-1 .1.5-2 2.4-3.7 5-4.6Z',
    ],
  },
  tick: { label: 'Tick', mode: 'stroke', paths: ['M4 12.8 9.6 18.4 20 6.6'] },
  plus: { label: 'Plus', mode: 'stroke', paths: ['M12 4v16', 'M4 12h16'] },
  bell: {
    label: 'Bell',
    mode: 'fill',
    paths: [
      'M12 2a6.8 6.8 0 0 0-6.8 6.8c0 5-2.2 6.6-2.2 8.2 0 .7.5 1.1 1.2 1.1h15.6c.7 0 1.2-.4 1.2-1.1 0-1.6-2.2-3.2-2.2-8.2A6.8 6.8 0 0 0 12 2Z',
      'M8.8 19.8a3.3 3.3 0 0 0 6.4 0Z',
    ],
  },
  chat: {
    label: 'Chat',
    mode: 'stroke',
    paths: [
      'M12 3.5c5.2 0 9.2 3.5 9.2 8s-4 8-9.2 8c-1.2 0-2.4-.2-3.4-.6L3.4 20.6l1.5-4.3a7.2 7.2 0 0 1-2.1-4.8c0-4.5 4-8 9.2-8Z',
    ],
  },
  copy: {
    label: 'Copy',
    mode: 'stroke',
    paths: [
      'M11 8.6h7.4a2.6 2.6 0 0 1 2.6 2.6v7.2a2.6 2.6 0 0 1-2.6 2.6H11a2.6 2.6 0 0 1-2.6-2.6v-7.2A2.6 2.6 0 0 1 11 8.6Z',
      'M5 15.4A2 2 0 0 1 3 13.4V5.6A2.6 2.6 0 0 1 5.6 3h7.8a2 2 0 0 1 2 2',
    ],
  },
  search: {
    label: 'Search',
    mode: 'stroke',
    paths: [
      'M10.8 3.4a7.4 7.4 0 1 1 0 14.8a7.4 7.4 0 0 1 0-14.8Z',
      'M16.2 16.2 21 21',
    ],
  },
  user: {
    label: 'Person',
    mode: 'fill',
    paths: [
      'M12 2a5 5 0 1 1 0 10a5 5 0 0 1 0-10ZM12 14c5 0 9 2.6 9 6.2 0 1.1-.8 1.8-1.9 1.8H4.9C3.8 22 3 21.3 3 20.2 3 16.6 7 14 12 14Z',
    ],
  },
  clover: {
    label: 'Clover',
    mode: 'fill',
    paths: [
      'M11.4 11.4H6.3a4.9 4.9 0 1 1 5.1-5.1ZM12.6 11.4V6.3a4.9 4.9 0 1 1 5.1 5.1ZM12.6 12.6h5.1a4.9 4.9 0 1 1-5.1 5.1ZM11.4 12.6v5.1a4.9 4.9 0 1 1-5.1-5.1Z',
    ],
  },
  arch: {
    label: 'Arch',
    mode: 'fill',
    paths: [
      'M1.5 22V12.5a10.5 10.5 0 0 1 21 0V22h-4.2v-9.5a6.3 6.3 0 0 0-12.6 0V22Z',
      'M8 22v-9.5a4 4 0 0 1 8 0V22Z',
    ],
  },
  moon: {
    label: 'Moon',
    mode: 'fill',
    paths: ['M13.2 1.6A10.4 10.4 0 1 0 22.4 14.6 8.2 8.2 0 0 1 13.2 1.6Z'],
  },
  drop: {
    label: 'Drop',
    mode: 'fill',
    paths: [
      'M12 1.2c4.9 5.3 8 9.3 8 13.6a8 8 0 0 1-16 0c0-4.3 3.1-8.3 8-13.6Z',
    ],
  },
  steps: {
    label: 'Steps',
    mode: 'fill',
    paths: ['M2 22v-6.4h6V9.2h6V2.8h8V22Z'],
  },
  pinwheel: {
    label: 'Pinwheel',
    mode: 'fill',
    paths: [
      'M11.4 1.5v9.9H1.5a9.9 9.9 0 0 1 9.9-9.9ZM22.5 11.4h-9.9V1.5a9.9 9.9 0 0 1 9.9 9.9ZM12.6 22.5v-9.9h9.9a9.9 9.9 0 0 1-9.9 9.9ZM1.5 12.6h9.9v9.9a9.9 9.9 0 0 1-9.9-9.9Z',
    ],
  },
  hourglass: {
    label: 'Hourglass',
    mode: 'fill',
    paths: ['M3.4 2h17.2L12 11.6ZM12 12.4 20.6 22H3.4Z'],
  },
  branch: {
    label: 'Branch',
    mode: 'stroke',
    paths: [
      dot(6, 19),
      dot(6, 5),
      dot(18, 7),
      'M6 7.7v8.6',
      'M18 9.7c0 4-3 5.3-6.6 5.3-3 0-5 .4-5.4 1.3',
    ],
  },
  pull: {
    label: 'Pull request',
    mode: 'stroke',
    paths: [
      dot(5, 5),
      dot(5, 19),
      dot(19, 19),
      'M5 7.7v8.6',
      'M19 16.3V9a4 4 0 0 0-4-4h-3',
      'M14.8 2 11.8 5l3 3',
    ],
  },
  merge: {
    label: 'Merge',
    mode: 'stroke',
    paths: [
      dot(5.5, 5),
      dot(5.5, 19),
      dot(18.5, 13),
      'M5.5 7.7v8.6',
      'M5.9 7.6c.8 3.4 4.3 5.4 9.9 5.4',
    ],
  },
  fork: {
    label: 'Fork',
    mode: 'stroke',
    paths: [
      dot(5.5, 5),
      dot(18.5, 5),
      dot(12, 19),
      'M5.5 7.7v1.5a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3V7.7',
      'M12 12.2v4.1',
    ],
  },
  issue: {
    label: 'Issue',
    mode: 'stroke',
    paths: [
      'M12 2.2a9.8 9.8 0 1 1 0 19.6a9.8 9.8 0 0 1 0-19.6Z',
      dot(12, 12, 1.2),
    ],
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
  const { paths, mode, grid = 24 } = marks[id]
  ctx.save()
  ctx.translate(-width / 2, -height / 2)
  ctx.scale(width / grid, height / grid)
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
