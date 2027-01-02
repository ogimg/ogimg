import { __iconNode as arrowUpRight } from 'lucide-react/dist/esm/icons/arrow-up-right'
import { __iconNode as bell } from 'lucide-react/dist/esm/icons/bell'
import { __iconNode as check } from 'lucide-react/dist/esm/icons/check'
import { __iconNode as circleCheck } from 'lucide-react/dist/esm/icons/circle-check'
import { __iconNode as circleDot } from 'lucide-react/dist/esm/icons/circle-dot'
import { __iconNode as circlePlay } from 'lucide-react/dist/esm/icons/circle-play'
import { __iconNode as code } from 'lucide-react/dist/esm/icons/code'
import { __iconNode as command } from 'lucide-react/dist/esm/icons/command'
import { __iconNode as copy } from 'lucide-react/dist/esm/icons/copy'
import { __iconNode as droplet } from 'lucide-react/dist/esm/icons/droplet'
import { __iconNode as gitBranch } from 'lucide-react/dist/esm/icons/git-branch'
import { __iconNode as gitFork } from 'lucide-react/dist/esm/icons/git-fork'
import { __iconNode as gitMerge } from 'lucide-react/dist/esm/icons/git-merge'
import { __iconNode as gitPullRequestArrow } from 'lucide-react/dist/esm/icons/git-pull-request-arrow'
import { __iconNode as github } from 'lucide-react/dist/esm/icons/github'
import { __iconNode as globe } from 'lucide-react/dist/esm/icons/globe'
import { __iconNode as heart } from 'lucide-react/dist/esm/icons/heart'
import { __iconNode as layers } from 'lucide-react/dist/esm/icons/layers'
import { __iconNode as messageCircle } from 'lucide-react/dist/esm/icons/message-circle'
import { __iconNode as moon } from 'lucide-react/dist/esm/icons/moon'
import { __iconNode as mousePointer2 } from 'lucide-react/dist/esm/icons/mouse-pointer-2'
import { __iconNode as plus } from 'lucide-react/dist/esm/icons/plus'
import { __iconNode as quote } from 'lucide-react/dist/esm/icons/quote'
import { __iconNode as search } from 'lucide-react/dist/esm/icons/search'
import { __iconNode as sparkle } from 'lucide-react/dist/esm/icons/sparkle'
import { __iconNode as star } from 'lucide-react/dist/esm/icons/star'
import { __iconNode as terminal } from 'lucide-react/dist/esm/icons/terminal'
import { __iconNode as userRound } from 'lucide-react/dist/esm/icons/user-round'
import { __iconNode as zap } from 'lucide-react/dist/esm/icons/zap'
import { type IconNode, nodePath } from '../editor/more-icons'
import type { MarkId, MarkLayer } from '../editor/types'
import { mark } from '../site/mark'
import type { Context } from './surface'

type Mark = {
  label: string
  /** Paths on a 24 × 24 grid, unless `grid` says otherwise. */
  paths: string[]
  grid?: number
  /** A solid one is filled up to the outside of its lines. */
  mode: 'fill' | 'stroke' | 'evenodd' | 'solid'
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

const lucide = (
  label: string,
  parts: IconNode[],
  mode: 'stroke' | 'solid' = 'stroke',
): Mark => ({ label, mode, paths: parts.map(nodePath) })

/**
 * The icons to browse. The first ones are shapes of our own, which templates
 * use where a brand goes. The rest come from Lucide, like those in the search.
 */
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
  layers: lucide('Layers', layers),
  star: lucide('Star', star, 'solid'),
  spark: lucide('Spark', sparkle, 'solid'),
  bolt: lucide('Bolt', zap, 'solid'),
  heart: lucide('Heart', heart, 'solid'),
  moon: lucide('Moon', moon, 'solid'),
  drop: lucide('Drop', droplet, 'solid'),
  cursor: lucide('Cursor', mousePointer2, 'solid'),
  bell: lucide('Bell', bell, 'solid'),
  quote: lucide('Quote', quote, 'solid'),
  check: lucide('Check', circleCheck),
  play: lucide('Play', circlePlay),
  tick: lucide('Tick', check),
  plus: lucide('Plus', plus),
  arrow: lucide('Arrow', arrowUpRight),
  search: lucide('Search', search),
  user: lucide('Person', userRound),
  chat: lucide('Chat', messageCircle),
  copy: lucide('Copy', copy),
  globe: lucide('Globe', globe),
  command: lucide('Command', command),
  code: lucide('Code', code),
  terminal: lucide('Terminal', terminal),
  github: lucide('GitHub', github),
  branch: lucide('Branch', gitBranch),
  pull: lucide('Pull request', gitPullRequestArrow),
  merge: lucide('Merge', gitMerge),
  fork: lucide('Fork', gitFork),
  issue: lucide('Issue', circleDot),
}

export const markIds = Object.keys(marks) as MarkId[]

/** Takes the place of an icon from Lucide where its lines cannot be read. */
export const plainMark: MarkId = 'ring'

/** What an icon looks like, apart from its size and color. */
export type MarkLook = Pick<MarkLayer, 'mark' | 'paths'>

const lookOf = ({ mark: id, paths }: MarkLook): Omit<Mark, 'label'> =>
  paths ? { paths, mode: 'stroke' } : marks[id]

export function drawMark(
  ctx: Context,
  look: MarkLook,
  width: number,
  height: number,
  color: string,
) {
  const { paths, mode, grid = 24 } = lookOf(look)
  ctx.save()
  ctx.translate(-width / 2, -height / 2)
  ctx.scale(width / grid, height / grid)
  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const path of paths) {
    const shape = new Path2D(path)
    if (mode === 'stroke' || mode === 'solid') ctx.stroke(shape)
    if (mode !== 'stroke')
      ctx.fill(shape, mode === 'evenodd' ? 'evenodd' : 'nonzero')
  }
  ctx.restore()
}
