import type { SoftArtId } from '../editor/types'
import type { Paint } from './artwork'

/** Quiet pictures in one ink: light, dots and squares, without a line. */

/** See-through petals around a point. Where they meet, the color deepens. */
const petals: Paint = (ctx, ink, seed) => {
  ctx.translate(900, 330)
  ctx.rotate(seed * 0.35 + 0.16)
  const count = 9
  for (let i = 0; i < count; i++) {
    ctx.save()
    ctx.rotate((i / count) * Math.PI * 2)
    const light = ctx.createLinearGradient(0, 0, 0, -350)
    light.addColorStop(0, `${ink}00`)
    light.addColorStop(0.5, `${ink}52`)
    light.addColorStop(1, `${ink}d0`)
    ctx.fillStyle = light
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-176, -120, -136, -350, 0, -350)
    ctx.bezierCurveTo(136, -350, 176, -120, 0, 0)
    ctx.fill()
    ctx.restore()
  }
}

/** Rows of beads that swell where a slow wave goes through them. */
const beads: Paint = (ctx, ink, seed) => {
  const gap = 42
  ctx.fillStyle = ink
  ctx.beginPath()
  for (let y = gap / 2; y < 630; y += gap) {
    for (let x = gap / 2 + 6; x < 1200; x += gap) {
      const across = x / 1200
      const wave = Math.sin(x / 150 - y / 120 + 2.3 + seed * 1.4)
      const swell = Math.max(0, across * 1.5 - 0.55 + wave * 0.34)
      const radius = Math.min(1, swell) * gap * 0.47
      if (radius < 0.9) continue
      ctx.moveTo(x + radius, y)
      ctx.arc(x, y, radius, 0, Math.PI * 2)
    }
  }
  ctx.fill()
}

/** Squares that come loose from a full edge and get paler as they go. */
const mosaic: Paint = (ctx, ink, seed) => {
  const size = 42
  ctx.fillStyle = ink
  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 29; col++) {
      const at = Math.sin(col * 91.7 + row * 47.3 + seed * 13.1) * 9631.17
      const luck = at - Math.floor(at)
      const edge = col / 28 + (row / 14 - 0.5) * 0.24
      const full = (edge - 0.5) * 2.3
      if (luck > full) continue
      ctx.globalAlpha = Math.min(1, 0.16 + full * 0.62 + luck * 0.24)
      ctx.fillRect(col * size - 9, row * size, size, size)
    }
  }
}

/** Tall lights side by side, each one fading from its foot. */
const tubes: Paint = (ctx, ink, seed) => {
  const count = 16
  const width = 1200 / count
  for (let i = 0; i < count; i++) {
    const across = i / (count - 1)
    const wave = Math.sin(across * 7.4 + seed * 1.3 + 0.3)
    const tall = 90 + across ** 1.5 * 430 + wave * 74
    const light = ctx.createLinearGradient(0, 630 - tall, 0, 630)
    light.addColorStop(0, ink)
    light.addColorStop(0.24, `${ink}c4`)
    light.addColorStop(1, `${ink}00`)
    ctx.fillStyle = light
    ctx.beginPath()
    ctx.roundRect(i * width + 4, 630 - tall, width - 8, tall + 60, width / 2)
    ctx.fill()
  }
}

export const softArt: Record<SoftArtId, Paint> = {
  petals,
  beads,
  mosaic,
  tubes,
}
