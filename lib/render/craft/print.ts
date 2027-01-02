import { luminance, mix } from '../../editor/color'
import { board, type Maker } from './kit'

const { width, height } = board

/** Big shapes in a few inks, printed over each other and slightly off. */
export const overprint: Maker = ({ ctx, colors, seed, depth }) => {
  const [paperColor, ...inks] = [...colors].sort(
    (a, b) => luminance(b) - luminance(a),
  )
  const ink = (index: number) => inks[index % inks.length] ?? '#2440ff'
  ctx.fillStyle = mix(paperColor, '#ffffff', 0.35)
  ctx.fillRect(0, 0, width, height)
  ctx.globalCompositeOperation = 'multiply'
  const drift = (index: number, reach: number) =>
    reach * Math.sin(seed * 1.3 + index * 2.2)

  // A disc that fades into halftone dots toward its lower edge.
  const disc = { x: 850 + drift(0, 90), y: 250 + drift(1, 40), r: 290 }
  const cell = 15
  ctx.fillStyle = ink(0)
  ctx.beginPath()
  const rows = Math.ceil(disc.r / (cell * 0.866))
  for (let row = -rows; row <= rows; row++) {
    for (let col = -20; col <= 20; col++) {
      const x = (col + (row & 1 ? 0.5 : 0)) * cell
      const y = row * cell * 0.866
      const out = Math.hypot(x, y)
      if (out > disc.r) continue
      const tone = 1.02 - (y / disc.r + 1) * 0.36 * depth
      const radius = Math.max(1.2, cell * 0.62 * tone)
      ctx.moveTo(disc.x + x + radius, disc.y + y)
      ctx.arc(disc.x + x, disc.y + y, radius, 0, Math.PI * 2)
    }
  }
  ctx.fill()

  // The mark: a disc with a rounded square cut out of it.
  const ring = { x: 330 + drift(2, 80), y: 420 + drift(3, 40), r: 255 }
  ctx.save()
  ctx.translate(ring.x, ring.y)
  ctx.rotate(0.2 * Math.sin(seed))
  ctx.beginPath()
  ctx.arc(0, 0, ring.r, 0, Math.PI * 2)
  ctx.roundRect(-104, -104, 208, 208, 54)
  ctx.fillStyle = ink(1)
  ctx.fill('evenodd')
  ctx.restore()

  ctx.fillStyle = ink(2)
  ctx.beginPath()
  ctx.arc(610 + drift(4, 70), height + 10, 330, Math.PI, 0)
  ctx.fill()

  ctx.save()
  ctx.translate(560 + drift(5, 60), 120)
  ctx.rotate(-0.5)
  ctx.fillStyle = ink(1)
  for (let i = 0; i < 6; i++) ctx.fillRect(-300, i * 24, 600, 11)
  ctx.restore()
  ctx.globalCompositeOperation = 'source-over'
}

/** Square tiles with one simple cut each. No two boards are alike. */
export const mosaic: Maker = ({ ctx, colors, random }) => {
  const size = 105
  const pickColor = (not = '') => {
    const rest = colors.filter((color) => color !== not)
    return rest[Math.floor(random() * rest.length)] ?? colors[0]
  }
  for (let y = 0; y < height; y += size) {
    for (let x = 0; x < width; x += size) {
      const back = pickColor()
      const front = pickColor(back)
      const cut = Math.floor(random() * 7)
      ctx.save()
      ctx.translate(x + size / 2, y + size / 2)
      ctx.rotate((Math.floor(random() * 4) * Math.PI) / 2)
      const half = size / 2
      ctx.fillStyle = back
      ctx.fillRect(-half - 0.3, -half - 0.3, size + 0.6, size + 0.6)
      ctx.beginPath()
      ctx.rect(-half, -half, size, size)
      ctx.clip()
      ctx.fillStyle = front
      ctx.beginPath()
      if (cut === 0) ctx.arc(-half, -half, size, 0, Math.PI / 2)
      if (cut === 0) ctx.lineTo(-half, -half)
      if (cut === 1) {
        ctx.arc(-half, 0, half, -Math.PI / 2, Math.PI / 2)
        ctx.moveTo(0, -half)
        ctx.arc(0, 0, half, -Math.PI / 2, Math.PI / 2)
      }
      if (cut === 2) {
        ctx.arc(0, 0, half * 0.82, 0, Math.PI * 2)
        ctx.roundRect(-half * 0.34, -half * 0.34, half * 0.68, half * 0.68, 10)
      }
      if (cut === 3) {
        ctx.moveTo(-half, -half)
        ctx.lineTo(half, -half)
        ctx.lineTo(-half, half)
      }
      if (cut === 4)
        for (let i = 0; i < 4; i++)
          ctx.rect(-half, -half + (i * size) / 4, size, size / 8)
      if (cut === 5) {
        ctx.arc(-half, -half, half, 0, Math.PI / 2)
        ctx.lineTo(-half, -half)
        ctx.moveTo(half, half)
        ctx.arc(half, half, half, Math.PI, Math.PI * 1.5)
      }
      if (cut === 6)
        for (const [dx, dy] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ]) {
          const cx = (dx * half) / 2
          const cy = (dy * half) / 2
          ctx.moveTo(cx + half * 0.32, cy)
          ctx.arc(cx, cy, half * 0.32, 0, Math.PI * 2)
        }
      ctx.fill('evenodd')
      ctx.restore()
    }
  }
}
