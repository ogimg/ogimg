import { createSurface } from '../surface'
import { board, clamp, lit, type Maker, sweep } from './kit'

const { width, height } = board

/** A row of round pipes, standing at the heights of a slow wave. */
export const organ: Maker = ({ ctx, at, seed, depth, shade }) => {
  ctx.fillStyle = sweep(
    ctx,
    [0, 0, 0, height],
    [
      [0, lit(at(0), 0.03)],
      [1, at(0.08)],
    ],
  )
  ctx.fillRect(0, 0, width, height)
  const pipes = 17
  const wide = width / (pipes - 1)
  for (let i = 0; i < pipes; i++) {
    const swell =
      0.62 * Math.sin(i * 0.46 + seed) + 0.38 * Math.sin(i * 0.93 - seed * 0.8)
    const top = height * (0.43 - 0.34 * swell)
    const color = at(0.22 + 0.78 * (0.5 + 0.5 * swell))
    const x = (i - 0.5) * wide
    ctx.beginPath()
    ctx.roundRect(x, top, wide, height * 1.4, wide / 2)
    ctx.fillStyle = sweep(
      ctx,
      [x, 0, x + wide, 0],
      [
        [0, lit(color, -0.13 * depth)],
        [0.3, lit(color, 0.14 * depth)],
        [0.52, color],
        [1, lit(color, -0.2 * depth)],
      ],
    )
    shade({ blur: 26, x: 8, y: 4, alpha: 0.3 }, () => ctx.fill())
    // The rounded top catches more of the light than the sides do.
    const cap = ctx.createRadialGradient(
      x + wide * 0.36,
      top + wide * 0.34,
      1,
      x + wide * 0.42,
      top + wide * 0.44,
      wide * 0.6,
    )
    cap.addColorStop(0, `rgb(255 255 255 / ${0.5 * depth})`)
    cap.addColorStop(1, 'rgb(255 255 255 / 0)')
    ctx.fillStyle = cap
    ctx.fill()
  }
}

/** A tray of glazed beads. They swell toward one point. */
export const beads: Maker = ({ ctx, at, seed, depth }) => {
  const gap = 58
  const focus = {
    x: width * (0.5 + 0.36 * Math.sin(seed + 0.8)),
    y: height * (0.5 + 0.34 * Math.cos(seed * 1.2)),
  }
  ctx.fillStyle = lit(at(0), -0.03)
  ctx.fillRect(0, 0, width, height)
  const rowGap = gap * 0.866
  for (let row = -1; row < height / rowGap + 1; row++) {
    for (let col = -1; col < width / gap + 1; col++) {
      const x = col * gap + (row & 1 ? gap / 2 : 0)
      const y = row * rowGap
      const near = 1 - Math.hypot(x - focus.x, y - focus.y) / 820
      const radius = gap * (0.13 + 0.35 * clamp(near) ** 1.5)
      const color = at(0.1 + clamp(near) * 0.9)
      const drop = ctx.createRadialGradient(
        x + radius * 0.24,
        y + radius * 0.42,
        radius * 0.5,
        x + radius * 0.24,
        y + radius * 0.42,
        radius * 1.3,
      )
      drop.addColorStop(0, `rgb(6 6 24 / ${0.36 * depth})`)
      drop.addColorStop(1, 'rgb(6 6 24 / 0)')
      ctx.fillStyle = drop
      ctx.fillRect(x - gap, y - gap, gap * 2, gap * 2)
      const glaze = ctx.createRadialGradient(
        x - radius * 0.34,
        y - radius * 0.4,
        radius * 0.04,
        x,
        y,
        radius,
      )
      glaze.addColorStop(0, lit(color, 0.34 * depth))
      glaze.addColorStop(0.32, lit(color, 0.05 * depth))
      glaze.addColorStop(0.8, lit(color, -0.09 * depth))
      glaze.addColorStop(1, lit(color, -0.02 * depth))
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fillStyle = glaze
      ctx.fill()
    }
  }
}

/** Wide straps, over and under. */
export const weave: Maker = ({ ctx, at, seed, depth }) => {
  const size = 96
  const count = 17
  ctx.fillStyle = lit(at(0), -0.2)
  ctx.fillRect(0, 0, width, height)
  ctx.translate(width / 2, height / 2)
  ctx.rotate(-0.28 + 0.12 * Math.sin(seed))
  ctx.translate((-count * size) / 2, (-count * size) / 2)
  const strap = size * 0.9
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      const across = (row + col) % 2 === 0
      const x = col * size
      const y = row * size
      const lane = across ? row : col
      const color = at(0.5 + 0.5 * Math.sin(lane * 0.7 + (across ? seed : 2)))
      const long = size + strap * 0.16
      ctx.save()
      ctx.translate(x + size / 2, y + size / 2)
      if (!across) ctx.rotate(Math.PI / 2)
      // Rounded across the strap, and darker where it dives under the next.
      ctx.fillStyle = sweep(
        ctx,
        [0, -strap / 2, 0, strap / 2],
        [
          [0, lit(color, -0.08 * depth)],
          [0.34, lit(color, 0.06 * depth)],
          [1, lit(color, -0.12 * depth)],
        ],
      )
      ctx.fillRect(-long / 2, -strap / 2, long, strap)
      const edge = `rgb(6 6 24 / ${0.44 * depth})`
      ctx.fillStyle = sweep(
        ctx,
        [-long / 2, 0, long / 2, 0],
        [
          [0, edge],
          [0.24, 'rgb(6 6 24 / 0)'],
          [0.76, 'rgb(6 6 24 / 0)'],
          [1, edge],
        ],
      )
      ctx.fillRect(-long / 2, -strap / 2, long, strap)
      ctx.restore()
    }
  }
}

/** One satin ribbon, turning over itself as it crosses the page. */
export const ribbon: Maker = ({ ctx, at, seed, depth }) => {
  ctx.fillStyle = at(0)
  ctx.fillRect(0, 0, width, height)
  const strips = 200
  const wave = (turn: number, reach: number) => reach * Math.sin(turn)
  const thread = (u: number) => {
    const turn = u * Math.PI * 1.5
    return {
      start: height * 0.24 + u * 330 + wave(turn + seed, 60),
      up: height * 0.95 - u * 470 + wave(turn * 1.4 + seed, 190),
      down: -90 + u * 500 + wave(turn * 1.9 - seed, 210),
      end: height * 0.32 + u * 340 + wave(turn * 1.2 + seed * 0.6, 100),
    }
  }
  const left = -40
  const right = width + 40
  for (let i = 0; i < strips; i++) {
    const u = i / strips
    const near = thread(u)
    // A little wider than its place, so no gap shows between two strips.
    const far = thread((i + 1.5) / strips)
    ctx.beginPath()
    ctx.moveTo(left, near.start)
    ctx.bezierCurveTo(
      width * 0.32,
      near.up,
      width * 0.58,
      near.down,
      right,
      near.end,
    )
    ctx.lineTo(right, far.end)
    ctx.bezierCurveTo(
      width * 0.58,
      far.down,
      width * 0.32,
      far.up,
      left,
      far.start,
    )
    ctx.closePath()
    // Satin is pale where it faces the light and deep where it turns away.
    const facing = Math.sin(u * Math.PI * 3.3 + seed)
    const sheen = Math.max(0, Math.sin(u * Math.PI * 9 + seed)) ** 6
    const color = lit(
      at(0.12 + u * 0.88),
      (0.08 * facing + 0.07 * sheen) * depth,
    )
    ctx.fillStyle = sweep(
      ctx,
      [0, 0, width, 0],
      [
        [0, lit(color, -0.08 * depth)],
        [0.45, lit(color, 0.05 * depth)],
        [1, lit(color, -0.05 * depth)],
      ],
    )
    ctx.fill()
  }
}

/** An empty stage with one light on. Made for putting something on it. */
export const stage: Maker = ({ ctx, at, seed, depth }) => {
  const floor = height * 0.74
  const middle = width * (0.5 + 0.12 * Math.sin(seed))
  ctx.fillStyle = sweep(
    ctx,
    [0, 0, 0, floor],
    [
      [0, at(0)],
      [1, at(0.42)],
    ],
  )
  ctx.fillRect(0, 0, width, floor)
  ctx.fillStyle = sweep(
    ctx,
    [0, floor, 0, height],
    [
      [0, lit(at(0.5), 0.02)],
      [1, at(0.18)],
    ],
  )
  ctx.fillRect(0, floor, width, height - floor)

  // The beam is drawn small, so scaling it up softens its edges.
  const { canvas, ctx: haze } = createSurface(120, 63)
  for (let i = 0; i < 26; i++) {
    const share = i / 25
    const top = 3 + share * 5
    const base = 16 + share * 22
    haze.beginPath()
    haze.moveTo(60 - top, -4)
    haze.lineTo(60 + top, -4)
    haze.lineTo(60 + base, 50)
    haze.lineTo(60 - base, 50)
    haze.closePath()
    haze.fillStyle = 'rgb(255 255 255 / 0.022)'
    haze.fill()
  }
  ctx.save()
  ctx.globalAlpha = clamp(depth)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(canvas, middle - width / 2, 0, width, height)
  ctx.restore()

  const pool = (y: number, rx: number, ry: number, alpha: number) => {
    ctx.save()
    ctx.translate(middle, y)
    ctx.scale(rx, ry)
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    light.addColorStop(0, `rgb(255 255 255 / ${alpha * depth})`)
    light.addColorStop(0.6, `rgb(255 255 255 / ${alpha * 0.42 * depth})`)
    light.addColorStop(1, 'rgb(255 255 255 / 0)')
    ctx.fillStyle = light
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  pool(floor + 72, 620, 120, 0.42)

  const step = (y: number, rx: number, tall: number, place: number) => {
    const ry = rx * 0.13
    const color = at(place)
    ctx.beginPath()
    ctx.ellipse(middle, y + tall, rx, ry, 0, 0, Math.PI)
    ctx.lineTo(middle - rx, y)
    ctx.ellipse(middle, y, rx, ry, 0, Math.PI, 0, true)
    ctx.closePath()
    ctx.fillStyle = sweep(
      ctx,
      [middle - rx, 0, middle + rx, 0],
      [
        [0, lit(color, -0.16 * depth)],
        [0.36, lit(color, 0.06 * depth)],
        [0.6, color],
        [1, lit(color, -0.2 * depth)],
      ],
    )
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(middle, y, rx, ry, 0, 0, Math.PI * 2)
    const top = ctx.createRadialGradient(middle, y, 10, middle, y, rx)
    top.addColorStop(0, lit(color, 0.2 * depth))
    top.addColorStop(1, lit(color, 0.05 * depth))
    ctx.fillStyle = top
    ctx.fill()
  }
  step(floor + 34, 420, 26, 0.8)
  step(floor + 6, 330, 26, 0.95)
}
