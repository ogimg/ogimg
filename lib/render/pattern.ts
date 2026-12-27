import type { Backdrop, PatternId } from '../editor/types'
import type { Context } from './surface'

type Room = {
  ctx: Context
  width: number
  height: number
  /** The distance between two marks. */
  size: number
}

type Point = [x: number, y: number]

/** Every crossing of a grid that is centered on the canvas. */
function crossings({ width, height, size }: Room, visit: (at: Point) => void) {
  const cols = Math.ceil(width / size / 2)
  const rows = Math.ceil(height / size / 2)
  for (let row = -rows; row <= rows; row++)
    for (let col = -cols; col <= cols; col++)
      visit([width / 2 + col * size, height / 2 + row * size])
}

const line = (ctx: Context, from: Point, to: Point) => {
  ctx.moveTo(...from)
  ctx.lineTo(...to)
}

/** Each pattern draws its marks and says whether they are filled or lined. */
const patterns: Record<
  Exclude<PatternId, 'none'>,
  (room: Room) => 'fill' | 'stroke'
> = {
  dots(room) {
    const radius = Math.max(0.9, room.size * 0.052)
    crossings(room, ([x, y]) => {
      room.ctx.moveTo(x + radius, y)
      room.ctx.arc(x, y, radius, 0, Math.PI * 2)
    })
    return 'fill'
  },

  grid({ ctx, width, height, size }) {
    for (let x = (width / 2) % size; x <= width; x += size)
      line(ctx, [x, 0], [x, height])
    for (let y = (height / 2) % size; y <= height; y += size)
      line(ctx, [0, y], [width, y])
    return 'stroke'
  },

  lines({ ctx, width, height, size }) {
    for (let x = -height; x < width; x += size * 0.7)
      line(ctx, [x, height], [x + height, 0])
    return 'stroke'
  },

  cross(room) {
    const arm = room.size * 0.13
    crossings(room, ([x, y]) => {
      line(room.ctx, [x - arm, y], [x + arm, y])
      line(room.ctx, [x, y - arm], [x, y + arm])
    })
    return 'stroke'
  },

  rails({ ctx, width, height }) {
    const x = Math.round(width * 0.06)
    const y = Math.round(x * 0.95)
    for (const at of [x, width - x]) line(ctx, [at, 0], [at, height])
    for (const at of [y, height - y]) line(ctx, [0, at], [width, at])
    const node = 3.5
    for (const nx of [x, width - x])
      for (const ny of [y, height - y])
        ctx.fillRect(nx - node, ny - node, node * 2, node * 2)
    return 'stroke'
  },

  rings({ ctx, width, height, size }) {
    const x = width * 0.82
    const y = height * 0.18
    const reach = Math.hypot(x, height - y)
    for (let radius = size * 0.6; radius < reach; radius += size) {
      ctx.moveTo(x + radius, y)
      ctx.arc(x, y, radius, 0, Math.PI * 2)
    }
    return 'stroke'
  },

  rays({ ctx, width, height, size }) {
    const hub: Point = [width / 2, height * 1.04]
    const reach = Math.hypot(width, height) * 1.2
    const count = 2 * Math.max(6, Math.round(1100 / size))
    for (let i = 0; i < count; i += 2) {
      const from = (i / count) * Math.PI * 2
      const to = ((i + 1) / count) * Math.PI * 2
      ctx.moveTo(...hub)
      ctx.lineTo(
        hub[0] + Math.cos(from) * reach,
        hub[1] + Math.sin(from) * reach,
      )
      ctx.lineTo(hub[0] + Math.cos(to) * reach, hub[1] + Math.sin(to) * reach)
      ctx.closePath()
    }
    return 'fill'
  },

  waves({ ctx, width, height, size }) {
    const long = size * 2.4
    const tall = size * 0.34
    for (let y = -size; y < height + size; y += size * 0.62) {
      ctx.moveTo(-long, y)
      for (let x = -long; x < width + long; x += long / 2) {
        const up = Math.round(x / (long / 2)) % 2 === 0 ? -tall : tall
        ctx.quadraticCurveTo(x + long / 4, y + up, x + long / 2, y)
      }
    }
    return 'stroke'
  },

  checks({ ctx, width, height, size }) {
    for (let row = 0; row * size < height; row++)
      for (let col = row & 1; col * size < width; col += 2)
        ctx.rect(col * size, row * size, size, size)
    return 'fill'
  },

  bricks({ ctx, width, height, size }) {
    const tall = size * 0.62
    const long = size * 1.7
    for (let row = 0; row * tall < height + tall; row++) {
      const y = row * tall
      line(ctx, [0, y], [width, y])
      const shift = row & 1 ? long / 2 : 0
      for (let x = shift; x < width; x += long) line(ctx, [x, y], [x, y + tall])
    }
    return 'stroke'
  },

  hex({ ctx, width, height, size }) {
    const side = size * 0.6
    const across = side * Math.sqrt(3)
    for (let row = -1; row * side * 1.5 < height + side; row++) {
      for (let col = -1; col * across < width + across; col++) {
        const x = col * across + (row & 1 ? across / 2 : 0)
        const y = row * side * 1.5
        // Three sides each. The neighbors draw the other three.
        ctx.moveTo(x, y - side)
        ctx.lineTo(x + across / 2, y - side / 2)
        ctx.lineTo(x + across / 2, y + side / 2)
        ctx.lineTo(x, y + side)
      }
    }
    return 'stroke'
  },
}

export function drawPattern(
  ctx: Context,
  backdrop: Backdrop,
  width: number,
  height: number,
) {
  const { pattern, patternColor, patternOpacity, patternSize } = backdrop
  if (pattern === 'none') return
  ctx.save()
  ctx.globalAlpha = patternOpacity / 100
  ctx.fillStyle = patternColor
  ctx.strokeStyle = patternColor
  ctx.lineWidth = 1
  ctx.beginPath()
  const finish = patterns[pattern]({ ctx, width, height, size: patternSize })
  if (finish === 'fill') ctx.fill()
  else ctx.stroke()
  ctx.restore()
}
