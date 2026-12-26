import { board, lit, type Maker, sweep } from './kit'

const { width, height } = board

/** Sheets of cut paper, stacked so each one shades the sheet behind it. */
export const paper: Maker = ({ ctx, at, seed, depth, shade }) => {
  ctx.fillStyle = at(0)
  ctx.fillRect(0, 0, width, height)
  ctx.translate(width / 2, height / 2)
  ctx.rotate(-0.13)
  ctx.translate(-width / 2, -height / 2)
  const sheets = 7
  for (let i = 0; i < sheets; i++) {
    const place = (i + 1) / sheets
    const top = -60 + i * 106
    const reach = 34 + 22 * Math.sin(i * 2.1 + seed)
    const edge = (x: number) =>
      top +
      reach * Math.sin(x / (168 + 26 * Math.sin(i * 1.7)) + i * 1.9 + seed) +
      reach * 0.6 * Math.sin(x / 91 + i * 0.8 - seed * 0.7)
    const trace = () => {
      for (let x = -160; x <= width + 160; x += 10) ctx.lineTo(x, edge(x))
    }
    const color = at(place)
    ctx.beginPath()
    trace()
    ctx.lineTo(width + 160, height + 300)
    ctx.lineTo(-160, height + 300)
    ctx.closePath()
    ctx.fillStyle = sweep(
      ctx,
      [0, top - 60, 0, top + 240],
      [
        [0, lit(color, 0.05 * depth)],
        [1, lit(color, -0.03 * depth)],
      ],
    )
    shade({ blur: 38, y: -9, alpha: 0.34 }, () => ctx.fill())
    ctx.beginPath()
    trace()
    ctx.lineWidth = 1.6
    ctx.strokeStyle = `rgb(255 255 255 / ${0.34 * depth})`
    ctx.stroke()
  }
}

/** One sheet, folded back and forth into a fan. */
export const pleats: Maker = ({ ctx, at, seed, depth }) => {
  const folds = 30
  const hub = { x: width * (0.5 + 0.34 * Math.sin(seed)), y: height * 1.32 }
  const far = 1500
  const spread = Math.PI * 0.86
  const start = -Math.PI / 2 - spread / 2
  ctx.fillStyle = at(0)
  ctx.fillRect(0, 0, width, height)
  for (let i = 0; i < folds; i++) {
    const color = at((i + 0.5) / folds)
    const step = spread / folds
    // Each fold has a face toward the light and one turned away from it.
    for (const side of [0, 1]) {
      const from = start + (i + side / 2) * step
      const to = from + step / 2 + 0.002
      const middle = (from + to) / 2
      const across = {
        x: Math.cos(middle + Math.PI / 2) * 24,
        y: Math.sin(middle + Math.PI / 2) * 24,
      }
      const mid = {
        x: hub.x + Math.cos(middle) * 760,
        y: hub.y + Math.sin(middle) * 760,
      }
      ctx.beginPath()
      ctx.moveTo(hub.x, hub.y)
      ctx.lineTo(hub.x + Math.cos(from) * far, hub.y + Math.sin(from) * far)
      ctx.lineTo(hub.x + Math.cos(to) * far, hub.y + Math.sin(to) * far)
      ctx.closePath()
      ctx.fillStyle = sweep(
        ctx,
        [
          mid.x - across.x,
          mid.y - across.y,
          mid.x + across.x,
          mid.y + across.y,
        ],
        side
          ? [
              [0, lit(color, -0.13 * depth)],
              [1, lit(color, -0.04 * depth)],
            ]
          : [
              [0, lit(color, 0.02 * depth)],
              [1, lit(color, 0.1 * depth)],
            ],
      )
      ctx.fill()
    }
  }
  const shadow = ctx.createRadialGradient(hub.x, hub.y, 240, hub.x, hub.y, 1000)
  shadow.addColorStop(0, `rgb(6 6 24 / ${0.42 * depth})`)
  shadow.addColorStop(1, 'rgb(6 6 24 / 0)')
  ctx.fillStyle = shadow
  ctx.fillRect(0, 0, width, height)
}

/** Rows of round flaps, each one lying over the row above it. */
export const scales: Maker = ({ ctx, at, seed, depth, shade }) => {
  const size = 92
  const rows = Math.ceil(height / (size * 0.5)) + 3
  ctx.fillStyle = at(0)
  ctx.fillRect(0, 0, width, height)
  for (let row = -1; row < rows; row++) {
    const y = row * size * 0.5
    const odd = row & 1
    for (let col = -1; col < width / size + 1; col++) {
      const x = col * size + (odd ? size / 2 : 0)
      const wave = 0.16 * Math.sin(col * 0.62 + row * 0.35 + seed * 1.4)
      const color = at(row / rows + wave)
      const face = ctx.createRadialGradient(x, y - 8, 4, x, y, size * 0.52)
      face.addColorStop(0, lit(color, -0.12 * depth))
      face.addColorStop(0.72, color)
      face.addColorStop(1, lit(color, 0.13 * depth))
      ctx.beginPath()
      ctx.arc(x, y, size * 0.52, 0, Math.PI * 2)
      ctx.fillStyle = face
      shade({ blur: 12, y: 5, alpha: 0.32 }, () => ctx.fill())
    }
  }
}

/** Doorways cut one inside the other, each deeper than the last. */
export const arches: Maker = ({ ctx, at, seed, depth, shade }) => {
  ctx.fillStyle = at(0)
  ctx.fillRect(0, 0, width, height)
  const wide = 300
  const layers = 6
  for (const row of [0, 1]) {
    for (let col = -1; col < 5; col++) {
      const x = col * wide + (row ? wide / 2 : 0)
      const tall = 330
      const base = height * 0.56 + row * (tall + 8)
      ctx.save()
      ctx.beginPath()
      ctx.rect(x, base - tall - 40, wide, tall + 40)
      ctx.clip()
      for (let i = 0; i < layers; i++) {
        const inset = 10 + i * 22
        const w = wide - inset * 2
        const top = base - tall + i * 24
        const place = (i / (layers - 1) + 0.12 * Math.sin(col + seed)) * 0.95
        const color = at(place + 0.06)
        const trace = () => {
          ctx.beginPath()
          ctx.moveTo(x + inset, base + 40)
          ctx.lineTo(x + inset, top + w / 2)
          ctx.arc(x + wide / 2, top + w / 2, w / 2, Math.PI, 0)
          ctx.lineTo(x + inset + w, base + 40)
          ctx.closePath()
        }
        trace()
        ctx.fillStyle = sweep(
          ctx,
          [0, top, 0, base],
          [
            [0, lit(color, -0.07 * depth)],
            [0.6, color],
            [1, lit(color, 0.05 * depth)],
          ],
        )
        ctx.fill()
        // The wall around the opening drops its shadow into it.
        ctx.save()
        ctx.clip()
        ctx.beginPath()
        ctx.rect(x - 200, top - 200, wide + 400, tall + 600)
        ctx.moveTo(x + inset, base + 40)
        ctx.lineTo(x + inset, top + w / 2)
        ctx.arc(x + wide / 2, top + w / 2, w / 2, Math.PI, 0)
        ctx.lineTo(x + inset + w, base + 40)
        ctx.closePath()
        ctx.fillStyle = color
        shade({ blur: 16, x: 5, y: 8, alpha: 0.42 }, () => ctx.fill('evenodd'))
        ctx.restore()
      }
      ctx.restore()
    }
  }
}

/** Rounded squares stepping down into a quarry. The shape of the mark. */
export const quarry: Maker = ({ ctx, at, seed, depth, shade }) => {
  const steps = 9
  const cx = width * (0.5 + 0.26 * Math.sin(seed + 1.1))
  const cy = height * (0.52 + 0.1 * Math.cos(seed * 1.3))
  ctx.fillStyle = at(1)
  ctx.fillRect(0, 0, width, height)
  // From the bottom up, so every ledge casts onto the ones below it.
  for (let i = steps - 1; i >= 0; i--) {
    const half = 74 + (steps - 1 - i) * 82
    const turn = (steps - 1 - i) * 0.045 * Math.sin(seed * 0.8 + 0.6)
    const color = at(i / steps)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(turn)
    ctx.beginPath()
    ctx.rect(-2400, -2400, 4800, 4800)
    ctx.roundRect(-half, -half, half * 2, half * 2, half * 0.36)
    ctx.fillStyle = sweep(
      ctx,
      [-half, -half, half, half],
      [
        [0, lit(color, -0.05 * depth)],
        [1, lit(color, 0.07 * depth)],
      ],
    )
    shade({ blur: 34, x: 10, y: 14, alpha: 0.42 }, () => ctx.fill('evenodd'))
    ctx.beginPath()
    ctx.roundRect(-half, -half, half * 2, half * 2, half * 0.36)
    ctx.lineWidth = 1.4
    ctx.strokeStyle = `rgb(255 255 255 / ${0.26 * depth})`
    ctx.stroke()
    ctx.restore()
  }
}
