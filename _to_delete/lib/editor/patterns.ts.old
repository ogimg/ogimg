type Context = CanvasRenderingContext2D

function glow(
  ctx: Context,
  color: string,
  x: number,
  y: number,
  radiusX: number,
  radiusY: number,
  intensity: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(radiusX, radiusY)
  ctx.globalAlpha *= intensity
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  light.addColorStop(0, color)
  light.addColorStop(0.5, `${color}70`)
  light.addColorStop(1, `${color}00`)
  ctx.fillStyle = light
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

function grain(ctx: Context) {
  // Seed the grain so the preview and a fresh export have identical speckles.
  const tile = document.createElement('canvas')
  tile.width = tile.height = 180
  const brush = tile.getContext('2d')
  if (!brush) return
  const pixels = brush.createImageData(tile.width, tile.height)
  let seed = 173
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    pixels.data.fill(seed >>> 24, i, i + 3)
    pixels.data[i + 3] = 12
  }
  brush.putImageData(pixels, 0, 0)
  const pattern = ctx.createPattern(tile, 'repeat')
  if (pattern) {
    ctx.fillStyle = pattern
    ctx.fillRect(0, 0, 1200, 630)
  }
}

function prism(ctx: Context, accent: string) {
  glow(ctx, accent, -55, -44, 520, 340, 0.94)
  glow(ctx, accent, 1080, 485, 730, 425, 0.86)
  for (let left = 0; left < 1200; left += 60) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, 0, 60, 630)
    ctx.clip()
    const position = left / 1200
    const height = 780 - 460 * position
    const light = Math.min(1, position * position * 1.6)
    glow(ctx, accent, left + 4, height, 95, 290, light)
    glow(ctx, '#FFFFFF', left + 78, height + 145, 84, 440, light * 0.61)
    glow(ctx, accent, left - 12, height, 18, 340, light)
    glow(ctx, '#FFFFFF', left + 70, 12, 85, 340, (1 - position) * 0.7)
    ctx.restore()
  }
  grain(ctx)
}

function orbit(ctx: Context, accent: string) {
  ctx.lineWidth = 1.35
  ctx.strokeStyle = `${accent}AE`
  for (let i = 0; i < 188; i++) {
    const angle = (i * 2 * Math.PI) / 188
    const bend = 2 * angle + 0.5
    const x = 984 + 270 * Math.cos(angle) + 65 * Math.sin(bend)
    const y = 335 + 229 * Math.sin(angle) + 86 * Math.cos(bend)
    const radius = 126 + 48 * Math.sin(3 * angle)
    ctx.beginPath()
    ctx.ellipse(x, y, radius, radius * 0.62, angle * 1.5, 0, Math.PI * 2)
    ctx.stroke()
  }
}

function mist(ctx: Context, accent: string) {
  glow(ctx, accent, 80, 580, 600, 360, 0.82)
  glow(ctx, accent, 1150, -35, 610, 565, 0.94)
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.translate(0, i * 65)
    ctx.beginPath()
    ctx.moveTo(0, 325 + i * 29)
    ctx.bezierCurveTo(490, 80, 850, 780 - 110 * i, 1200, -150)
    ctx.lineTo(1200, 630)
    ctx.lineTo(0, 630)
    ctx.closePath()
    ctx.clip()
    glow(ctx, '#FFFFFF', 730, 235, 670, 300, 0.72)
    glow(ctx, accent, 940, 420 - 65 * i, 420, 310, 0.48)
    glow(ctx, '#FFFFFF', 160, 270, 490, 245, 0.72)
    ctx.restore()
  }
  grain(ctx)
}

// Ordered 4×4 Bayer thresholds turn a continuous wave into printable pixels.
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

function dither(ctx: Context, accent: string) {
  ctx.fillStyle = accent
  const strength = ctx.globalAlpha
  for (let row = 0; row < 100; row++) {
    const y = row * 4
    const fade = 1 - y / 400
    ctx.globalAlpha = strength * Math.min(1, fade * 1.8)
    for (let col = 0; col < 300; col++) {
      const x = col * 4
      const wave = Math.sin(x / 78 + 1.9 * Math.cos(y / 99 + x / 193))
      const detail = Math.sin(x / 39 - y / 97) * 0.15
      const density = (wave * 0.64 + detail + 0.6) * fade
      const threshold = bayer[(row % 4) * 4 + (col % 4)]
      if (density * 16 > threshold + 0.5) ctx.fillRect(x, y, 4, 4)
    }
  }
}

function grid(ctx: Context, accent: string) {
  ctx.fillStyle = ctx.strokeStyle = accent
  ctx.setLineDash([9, 5])
  ctx.globalAlpha *= 0.32
  ctx.beginPath()
  for (const x of [294, 906]) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 630)
  }
  for (const y of [216, 414]) {
    ctx.moveTo(0, y)
    ctx.lineTo(1200, y)
  }
  ctx.stroke()

  for (let y = 9; y < 630; y += 14) {
    if (y >= 210 && y <= 420) continue
    for (let x = 306; x < 906; x += 14) ctx.fillRect(x, y, 2, 2)
  }
}

const patterns = { prism, orbit, mist, dither, grid }

export function paintPattern(
  ctx: Context,
  style: keyof typeof patterns,
  accent: string,
  paper: string,
  texture: number,
) {
  ctx.save()
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 1200, 630)
  ctx.globalAlpha *= texture / 100
  patterns[style](ctx, accent)
  ctx.restore()
}
