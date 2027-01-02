import type { LineArtId } from '../editor/types'
import type { Paint } from './artwork'
import { fbm } from './noise'
import type { Context } from './surface'

/**
 * Drawings made of hairlines only, on the same 1200 × 630 board as the other
 * artworks. Each one leaves a calm side for words.
 */
const board = { width: 1200, height: 630 }
const turn = Math.PI * 2

/** Goes through every point of a curve that is given as a function. */
function trace(
  ctx: Context,
  steps: number,
  at: (t: number) => [number, number],
) {
  for (let i = 0; i <= steps; i++) {
    const [x, y] = at(i / steps)
    if (i) ctx.lineTo(x, y)
    else ctx.moveTo(x, y)
  }
}

/** A fixed random number from 0 to 1 for a place on a grid. */
function dice(x: number, y: number, seed: number) {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453
  return value - Math.floor(value)
}

/** Fine hair that trails from a round head and thins out on its way. */
const comet: Paint = (ctx, ink, seed) => {
  const head = { x: 948, y: 214, radius: 92 }
  const fade = ctx.createLinearGradient(head.x, head.y, 20, 560)
  fade.addColorStop(0, ink)
  fade.addColorStop(0.45, `${ink}b0`)
  fade.addColorStop(1, `${ink}00`)
  ctx.lineWidth = 1.15
  ctx.strokeStyle = fade
  const hairs = 120
  for (let i = 0; i <= hairs; i++) {
    const spread = (i / hairs) * 2 - 1
    const angle = 2.55 + spread * (Math.PI / 2)
    const x = head.x + head.radius * Math.cos(angle)
    const y = head.y + head.radius * Math.sin(angle)
    const sway = Math.sin(spread * 5 + seed * 2) * 26
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.bezierCurveTo(
      x - 190,
      y + 96 - spread * 34,
      430 + sway,
      470 - spread * 62 + sway,
      -60,
      560 - spread * (190 + Math.sin(seed) * 40),
    )
    ctx.stroke()
  }
  ctx.strokeStyle = ink
  for (let i = 0; i < 11; i++) {
    ctx.beginPath()
    ctx.arc(head.x, head.y, head.radius - i * 8.4, 0, turn)
    ctx.stroke()
  }
}

/** One band of lines that turns over as it crosses the page. */
const ribbon: Paint = (ctx, ink, seed) => {
  ctx.lineWidth = 1.15
  ctx.strokeStyle = `${ink}d8`
  const lines = 64
  for (let i = 0; i < lines; i++) {
    const side = i / (lines - 1) - 0.5
    ctx.beginPath()
    trace(ctx, 150, (t) => {
      const x = -40 + t * (board.width + 80)
      const middle = 420 - t * 120 + Math.sin(t * 5.2 + 0.4 + seed) * 86
      const width = Math.cos(t * 6.4 - 0.5 + seed * 0.8) * 250 * (0.5 + t * 0.6)
      const lean = Math.sin(t * 6.4 - 0.5 + seed * 0.8) * 90
      return [x + side * lean, middle + side * width]
    })
    ctx.stroke()
  }
}

/** Height lines of a hill country, with every fifth one drawn firmer. */
const contour: Paint = (ctx, ink, seed) => {
  const cell = 10
  const cols = Math.ceil(board.width / cell)
  const rows = Math.ceil(board.height / cell)
  const field: number[][] = []
  for (let row = 0; row <= rows; row++) {
    field.push([])
    for (let col = 0; col <= cols; col++) {
      const x = (col * cell) / 330 + seed * 3.1
      const y = (row * cell) / 330
      const hill = Math.hypot(col * cell - 930, (row * cell - 300) * 1.15) / 620
      field[row].push(
        fbm(x + 4, y + 9, 3) * 1.15 + 0.62 * Math.exp(-(hill ** 2)),
      )
    }
  }
  const levels = 30
  for (let i = 1; i < levels; i++) {
    const level = 0.34 + (i / levels) * 1.05
    ctx.beginPath()
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const [a, b] = [field[row][col], field[row][col + 1]]
        const [d, c] = [field[row + 1][col], field[row + 1][col + 1]]
        const cuts: [number, number][] = []
        const cut = (from: number, to: number) => (level - from) / (to - from)
        if (a > level !== b > level) cuts.push([col + cut(a, b), row])
        if (b > level !== c > level) cuts.push([col + 1, row + cut(b, c)])
        if (d > level !== c > level) cuts.push([col + cut(d, c), row + 1])
        if (a > level !== d > level) cuts.push([col, row + cut(a, d)])
        for (let k = 0; k + 1 < cuts.length; k += 2) {
          ctx.moveTo(cuts[k][0] * cell, cuts[k][1] * cell)
          ctx.lineTo(cuts[k + 1][0] * cell, cuts[k + 1][1] * cell)
        }
      }
    }
    ctx.lineWidth = i % 5 ? 1 : 2
    ctx.strokeStyle = i % 5 ? `${ink}a8` : ink
    ctx.stroke()
  }
}

/** Rings from three drops. Each keeps to the water that is nearest to it. */
const echo: Paint = (ctx, ink, seed) => {
  const drops = [
    { x: 742 + Math.sin(seed) * 60, y: 214 },
    { x: 1058, y: 352 + Math.cos(seed) * 50 - 50 },
    { x: 690, y: 648 },
  ]
  ctx.lineWidth = 1.2
  ctx.strokeStyle = ink
  for (const drop of drops) {
    ctx.save()
    for (const other of drops) {
      if (other === drop) continue
      // The half of the board that is closer to this drop than to the other.
      const angle = Math.atan2(other.y - drop.y, other.x - drop.x)
      const reach = Math.hypot(other.x - drop.x, other.y - drop.y) / 2
      const far = 2400
      const edge = (along: number, across: number): [number, number] => [
        drop.x + Math.cos(angle) * along - Math.sin(angle) * across,
        drop.y + Math.sin(angle) * along + Math.cos(angle) * across,
      ]
      ctx.beginPath()
      ctx.moveTo(...edge(reach, -far))
      ctx.lineTo(...edge(reach, far))
      ctx.lineTo(...edge(-far, far))
      ctx.lineTo(...edge(-far, -far))
      ctx.clip()
    }
    for (let radius = 10; radius < 700; radius += 13) {
      ctx.globalAlpha = Math.max(0, 1 - radius / 640)
      ctx.beginPath()
      ctx.arc(drop.x, drop.y, radius, 0, turn)
      ctx.stroke()
    }
    ctx.restore()
  }
}

/** A wire globe that leans. Its far side shows through, paler. */
const globe: Paint = (ctx, ink, seed) => {
  const center = { x: 900, y: 342 }
  const radius = 356
  const tilt = 0.42
  const draw = (at: (t: number) => [number, number, number]) => {
    for (const front of [false, true]) {
      ctx.beginPath()
      let down = false
      for (let i = 0; i <= 120; i++) {
        const [x, y, z] = at(i / 120)
        const ty = y * Math.cos(tilt) - z * Math.sin(tilt)
        const tz = y * Math.sin(tilt) + z * Math.cos(tilt)
        const shown = front ? tz >= 0 : tz <= 0
        const place = [
          center.x + (x * 0.96 - ty * 0.28) * radius,
          center.y + (ty * 0.96 + x * 0.28) * radius,
        ] as const
        if (shown && down) ctx.lineTo(...place)
        else if (shown) ctx.moveTo(...place)
        down = shown
      }
      ctx.strokeStyle = front ? ink : `${ink}38`
      ctx.stroke()
    }
  }
  ctx.lineWidth = 1.15
  for (let i = 1; i < 14; i++) {
    const height = Math.cos((i / 14) * Math.PI)
    const ring = Math.sqrt(1 - height * height)
    draw((t) => [Math.cos(t * turn) * ring, height, Math.sin(t * turn) * ring])
  }
  for (let i = 0; i < 18; i++) {
    const side = (i / 18) * Math.PI + seed * 0.3
    draw((t) => [
      Math.sin(t * turn) * Math.cos(side),
      Math.cos(t * turn),
      Math.sin(t * turn) * Math.sin(side),
    ])
  }
  ctx.strokeStyle = ink
  ctx.beginPath()
  ctx.arc(center.x, center.y, radius, 0, turn)
  ctx.stroke()
}

/** The corner of a large dial: fine ticks on rings that share one center. */
const dial: Paint = (ctx, ink, seed) => {
  const center = { x: 1010, y: 690 }
  ctx.strokeStyle = ink
  const ring = (radius: number, count: number, short: number, long: number) => {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * turn + seed * 0.05
      const whole = i % 10 === 0
      const length = whole ? long : i % 5 ? short : (short + long) / 2
      ctx.lineWidth = whole ? 2.4 : 1.1
      ctx.beginPath()
      ctx.moveTo(
        center.x + Math.cos(angle) * radius,
        center.y + Math.sin(angle) * radius,
      )
      ctx.lineTo(
        center.x + Math.cos(angle) * (radius - length),
        center.y + Math.sin(angle) * (radius - length),
      )
      ctx.stroke()
    }
  }
  ring(560, 300, 20, 48)
  ring(430, 200, 12, 30)
  ring(316, 100, 12, 26)
  ctx.lineWidth = 1.1
  for (const radius of [574, 444, 330, 218, 210]) {
    ctx.beginPath()
    ctx.arc(center.x, center.y, radius, 0, turn)
    ctx.stroke()
  }
}

/** A sheet of squares laid over hills. Nearer ground hides what is behind. */
const terrain: Paint = (ctx, ink, seed, paper) => {
  const cols = 62
  const rows = 34
  const height = (u: number, v: number) => {
    const peak = (x: number, y: number, size: number, tall: number) =>
      tall * Math.exp(-(((u - x) / size) ** 2) - ((v - y) / (size * 1.5)) ** 2)
    const roll = (fbm(u * 4 + seed * 2, v * 3 + 5, 3) - 0.5) * 90
    return (
      peak(0.72, 0.42, 0.11, 250) +
      peak(0.5, 0.24, 0.09, 110) +
      peak(0.92, 0.3, 0.1, 150) +
      roll
    )
  }
  const place = (col: number, row: number): [number, number] => {
    const u = col / cols
    const v = row / rows
    const near = 0.62 + v * 0.9
    return [
      600 + (u - 0.5) * 1560 * near,
      300 + v ** 1.35 * 400 - height(u, v) * near * 0.92,
    ]
  }
  ctx.lineWidth = 1
  ctx.strokeStyle = ink
  ctx.fillStyle = paper || '#ffffff'
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      ctx.beginPath()
      ctx.moveTo(...place(col, row))
      ctx.lineTo(...place(col + 1, row))
      ctx.lineTo(...place(col + 1, row + 1))
      ctx.lineTo(...place(col, row + 1))
      ctx.closePath()
      if (paper) ctx.fill()
      ctx.stroke()
    }
  }
}

/** The kind of flower that banknotes are engraved with. */
const rosette: Paint = (ctx, ink, seed) => {
  ctx.lineWidth = 1
  ctx.strokeStyle = `${ink}dc`
  const center = { x: 888, y: 315 }
  const wreath = (
    from: number,
    to: number,
    lines: number,
    lobes: number,
    depth: number,
    twist: number,
  ) => {
    for (let i = 0; i < lines; i++) {
      const part = i / (lines - 1)
      const base = from + (to - from) * part
      ctx.beginPath()
      trace(ctx, 420, (t) => {
        const angle = t * turn
        const wave = Math.sin(lobes * angle + part * twist + seed)
        const radius = base * (1 + depth * wave)
        return [
          center.x + Math.cos(angle) * radius,
          center.y + Math.sin(angle) * radius,
        ]
      })
      ctx.stroke()
    }
  }
  wreath(206, 258, 15, 18, 0.1, Math.PI)
  wreath(206, 258, 15, 18, 0.1, -Math.PI)
  wreath(64, 186, 20, 9, 0.16, 2.4)
  wreath(64, 186, 20, 9, 0.16, -2.4)
  wreath(286, 300, 4, 72, 0.016, turn)
}

/** A shell from the side: one spiral, and a rib for every bit it has grown. */
const shell: Paint = (ctx, ink, seed) => {
  const center = { x: 830, y: 356 }
  const grow = 0.176
  const at = (angle: number): [number, number] => {
    const radius = 5.2 * Math.exp(grow * angle)
    const lean = angle + 0.5 + seed * 0.4
    return [
      center.x + Math.cos(lean) * radius,
      center.y + Math.sin(lean) * radius * 0.94,
    ]
  }
  const end = turn * 3.86
  ctx.strokeStyle = ink
  ctx.lineWidth = 1.8
  ctx.beginPath()
  trace(ctx, 520, (t) => at(t * end))
  ctx.stroke()
  ctx.lineWidth = 1.05
  for (let angle = turn; angle <= end; angle += 0.068) {
    const [x, y] = at(angle)
    const [ix, iy] = at(angle - turn)
    const [cx, cy] = at(angle - turn * 0.42 + 2.2)
    const pull = 0.36
    ctx.globalAlpha = 0.86
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(
      (x + ix) / 2 + (cx - center.x) * pull,
      (y + iy) / 2 + (cy - center.y) * pull,
      ix,
      iy,
    )
    ctx.stroke()
  }
}

/** Square tiles with the same arcs, each laid one of two ways. */
const tiles: Paint = (ctx, ink, seed) => {
  const size = 105
  ctx.lineWidth = 1.2
  ctx.strokeStyle = ink
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 12; col++) {
      const flip = dice(col, row, Math.round(seed * 10)) > 0.5
      ctx.save()
      ctx.translate(col * size, row * size)
      ctx.beginPath()
      ctx.rect(0, 0, size, size)
      ctx.clip()
      if (flip) {
        ctx.translate(size, 0)
        ctx.scale(-1, 1)
      }
      for (const [x, y] of [
        [0, 0],
        [size, size],
      ]) {
        for (let i = 0; i < 7; i++) {
          ctx.beginPath()
          ctx.arc(x, y, size * (0.5 + (i - 3) * 0.068), 0, turn)
          ctx.stroke()
        }
      }
      ctx.restore()
    }
  }
}

/** Blocks piled up in a corner, with one side hatched. */
const blocks: Paint = (ctx, ink, seed, paper) => {
  const size = 74
  const rise = size / 2
  const run = size * 0.866
  const origin = { x: 872, y: 470 }
  const place = (x: number, y: number, z: number): [number, number] => [
    origin.x + (x - y) * run,
    origin.y + (x + y) * rise - z * size,
  ]
  const face = (...points: [number, number][]) => {
    ctx.beginPath()
    points.forEach((point, i) => {
      if (i) ctx.lineTo(...point)
      else ctx.moveTo(...point)
    })
    ctx.closePath()
    if (paper) ctx.fill()
    ctx.stroke()
  }
  ctx.lineJoin = 'round'
  ctx.strokeStyle = ink
  ctx.fillStyle = paper || '#ffffff'
  ctx.lineWidth = 1.5
  const piles = 5
  for (let x = 0; x < piles; x++) {
    for (let y = 0; y < piles; y++) {
      const luck = dice(x, y, Math.round(seed * 10) + 3)
      const tall = Math.max(0, Math.round(5.4 - x * 1.1 - y * 1.1 + luck * 1.6))
      for (let z = 0; z < tall; z++) {
        face(
          place(x + 1, y, z + 1),
          place(x + 1, y + 1, z + 1),
          place(x + 1, y + 1, z),
          place(x + 1, y, z),
        )
        ctx.lineWidth = 1
        ctx.beginPath()
        for (let i = 1; i < 10; i++) {
          ctx.moveTo(...place(x + 1, y + i / 10, z + 1))
          ctx.lineTo(...place(x + 1, y + i / 10, z))
        }
        ctx.stroke()
        ctx.lineWidth = 1.5
        face(
          place(x, y + 1, z + 1),
          place(x + 1, y + 1, z + 1),
          place(x + 1, y + 1, z),
          place(x, y + 1, z),
        )
        face(
          place(x, y, z + 1),
          place(x + 1, y, z + 1),
          place(x + 1, y + 1, z + 1),
          place(x, y + 1, z + 1),
        )
      }
    }
  }
}

/** A row of arches, one inside the other, that grows across the page. */
const arches: Paint = (ctx, ink, seed) => {
  const count = 5
  const width = board.width / count
  ctx.lineWidth = 1.2
  ctx.strokeStyle = ink
  for (let i = 0; i < count; i++) {
    const middle = (i + 0.5) * width
    const tall = 150 + i * 82 + Math.sin(i * 2.1 + seed * 2) * (seed ? 46 : 0)
    for (let ring = 0; ring < 11; ring++) {
      const radius = width / 2 - 6 - ring * 10.4
      const top = board.height - tall + ring * 10.4
      ctx.beginPath()
      ctx.moveTo(middle - radius, board.height + 4)
      ctx.lineTo(middle - radius, top + radius)
      ctx.arc(middle, top + radius, radius, Math.PI, turn)
      ctx.lineTo(middle + radius, board.height + 4)
      ctx.stroke()
    }
  }
}

export const lineArt: Record<LineArtId, Paint> = {
  comet,
  ribbon,
  contour,
  echo,
  globe,
  dial,
  terrain,
  rosette,
  shell,
  tiles,
  blocks,
  arches,
}

export const isLineArt = (id: string): id is LineArtId =>
  Object.hasOwn(lineArt, id)
