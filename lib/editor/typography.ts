import type { Design, Mark } from './types'

export const fonts = {
  sans: { label: 'Inter', variable: '--ui' },
  display: { label: 'Space Grotesk', variable: '--display' },
  serif: { label: 'Instrument Serif', variable: '--editorial' },
  mono: { label: 'Geist Mono', variable: '--mono' },
}

function drawMark(
  ctx: CanvasRenderingContext2D,
  mark: Mark,
  size: number,
  logo?: HTMLImageElement,
) {
  ctx.save()
  ctx.scale(size / 100, size / 100)
  ctx.translate(50, 50)
  if (mark === 'custom' && logo) {
    const scale = 100 / Math.max(logo.width, logo.height)
    ctx.drawImage(
      logo,
      (-logo.width * scale) / 2,
      (-logo.height * scale) / 2,
      logo.width * scale,
      logo.height * scale,
    )
  } else if (mark === 'peak') {
    ctx.fill(new Path2D('M-50 36L-8 -40L6 -15L-22 36Z M-12 36L15 -12L44 36Z'))
  } else if (mark === 'bloom') {
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(-7, -49, 14, 50)
      ctx.rotate(Math.PI / 6)
    }
  } else if (mark === 'rings') {
    ctx.rotate(Math.PI / 4)
    ctx.strokeStyle = ctx.fillStyle
    ctx.lineWidth = 7
    for (const x of [-16, 0, 16]) {
      ctx.beginPath()
      ctx.ellipse(x, 0, 24, 48, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
  } else if (mark === 'stack') {
    for (let i = 0; i < 3; i++) {
      ctx.fill(new Path2D('M-46 -18L0 -42L46 -18L0 6Z'))
      ctx.translate(0, 19)
    }
  }
  ctx.restore()
}

function wrap(ctx: CanvasRenderingContext2D, value: string, maxWidth: number) {
  if (!value) return []
  const lines: string[] = []
  for (const paragraph of value.split('\n')) {
    let line = ''
    for (const word of paragraph.split(' ')) {
      const next = line ? `${line} ${word}` : word
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line)
        line = word
      } else {
        line = next
      }
      if (ctx.measureText(line).width > maxWidth) {
        const characters = Array.from(line)
        line = ''
        for (const char of characters) {
          if (line && ctx.measureText(line + char).width > maxWidth) {
            lines.push(line)
            line = ''
          }
          line += char
        }
      }
    }
    lines.push(line)
  }
  return lines
}

export async function drawText(
  ctx: CanvasRenderingContext2D,
  design: Design,
  logo?: HTMLImageElement,
) {
  const { title, subtitle, footer, mark, align, font, color, width, height } =
    design
  const style = getComputedStyle(document.body)
  const family = style.getPropertyValue(fonts[font].variable) || 'sans-serif'
  const ui = style.getPropertyValue('--ui') || 'sans-serif'
  const unit = width / 1200
  const size = design.size * unit
  const small = design.subtitleSize * unit
  const heading = `${design.weight} ${size}px ${family}`
  const subheading = `430 ${small}px ${ui}`
  await Promise.all([
    document.fonts.load(heading),
    document.fonts.load(subheading),
  ])
  const side = mark === 'none' ? 0 : design.markSize * unit
  const gap = side && title ? side * 0.21 : 0
  const maxWidth = (width * design.textWidth) / 100
  const anchor = align === 'left' ? 0 : align === 'center' ? 0.5 : 1
  const tracking = font === 'serif' ? -0.02 : -0.052
  ctx.font = heading
  ctx.letterSpacing = `${size * tracking}px`
  const lines = wrap(ctx, title, Math.max(size, maxWidth - side - gap))
  const titleWidth = Math.max(
    0,
    ...lines.map((line) => ctx.measureText(line).width),
  )
  const rowWidth = side + gap + titleWidth
  const rowHeight = Math.max(side, lines.length * size * 1.08)
  ctx.font = subheading
  ctx.letterSpacing = `${small * -0.025}px`
  const captions = wrap(ctx, subtitle, maxWidth)
  const blockWidth = Math.max(
    rowWidth,
    ...captions.map((line) => ctx.measureText(line).width),
  )
  const padding = captions.length && rowHeight ? small * 0.42 : 0
  const blockHeight = rowHeight + padding + captions.length * small * 1.3
  // Reduce an oversized block as a whole, preserving the chosen hierarchy.
  const fit = Math.min(
    1,
    (height * 0.9) / (blockHeight || 1),
    maxWidth / (blockWidth || 1),
  )
  // Keep the copy on the card when a longer title wraps or the aspect changes.
  const left = (width * design.x) / 100 - anchor * blockWidth * fit
  const top = (height * design.y) / 100 - (blockHeight * fit) / 2
  ctx.save()
  ctx.translate(
    Math.max(0, Math.min(left, width - blockWidth * fit)),
    Math.max(0, Math.min(top, height - blockHeight * fit)),
  )
  ctx.scale(fit, fit)
  ctx.translate(anchor * blockWidth, 0)
  ctx.fillStyle = color
  ctx.textBaseline = 'middle'
  ctx.textAlign = align
  if (side) {
    ctx.save()
    ctx.translate(-anchor * rowWidth, (rowHeight - side) / 2)
    drawMark(ctx, mark, side, logo)
    ctx.restore()
  }
  ctx.font = heading
  ctx.letterSpacing = `${size * tracking}px`
  lines.forEach((line, index) => {
    const y = rowHeight / 2 + (index - (lines.length - 1) / 2) * size * 1.08
    ctx.fillText(line, (1 - anchor) * (side + gap), y + size * 0.03)
  })
  ctx.font = subheading
  ctx.letterSpacing = `${small * -0.025}px`
  ctx.globalAlpha = 0.8
  captions.forEach((line, index) => {
    ctx.fillText(line, 0, rowHeight + padding + (index + 0.5) * small * 1.3)
  })
  ctx.restore()
  if (footer) {
    ctx.fillStyle = color
    ctx.textBaseline = 'bottom'
    ctx.font = `500 ${25 * unit}px ${ui}`
    ctx.fillText(footer, width * 0.07, height * 0.9, width * 0.86)
  }
}
