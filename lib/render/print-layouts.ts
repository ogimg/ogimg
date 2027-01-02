import {
  type LayoutId,
  type LayoutSettings,
  layoutDefaults,
} from '../editor/print-layouts'
import type { Context } from './surface'

/** Anchor the rules to the edges of the sheet. Keep the ink and dots in design
 * pixels so a change of aspect ratio never stretches them. */
export function drawPrintLayout(
  ctx: Context,
  id: LayoutId,
  w: number,
  h: number,
  ink: string,
  overrides?: Partial<LayoutSettings>,
) {
  const { style, weight, opacity, margin, spacing } = {
    ...layoutDefaults(id),
    ...overrides,
  }
  const step = Math.max(4, spacing)
  const mx = (w * margin) / 100
  const my = (h * margin) / 100
  const left = mx,
    right = w - mx,
    top = my,
    bottom = h - my
  const mark = Math.min(w, h) * 0.016
  const alpha = (ctx.globalAlpha * opacity) / 100
  ctx.save()
  ctx.fillStyle = ctx.strokeStyle = ink
  ctx.lineWidth = weight
  ctx.globalAlpha = alpha
  if (style === 'dashed') ctx.setLineDash([step * 0.64, step * 0.36])
  if (style === 'dotted') {
    // Match the dot fields so individual dots survive a small preview.
    ctx.lineWidth = weight * 2
    ctx.lineCap = 'round'
    ctx.setLineDash([0.1, Math.max(step / 2, weight * 3)])
  }

  function line(x: number, y: number, endX: number, endY: number) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(endX, endY)
    ctx.stroke()
  }
  const horizontal = (y: number) => line(0, y, w, y)
  const vertical = (x: number) => line(x, 0, x, h)
  function cross(x: number, y: number) {
    ctx.fillRect(x - mark, y - weight / 2, mark * 2, weight)
    ctx.fillRect(x - weight / 2, y - mark, weight, mark * 2)
  }

  // Center each field with a little air between the last dot and its rule.
  function dots(x: number, y: number, endX: number, endY: number) {
    const size = Math.min(step / 2, weight * 2)
    const cols = Math.floor((endX - x) / step)
    const rows = Math.floor((endY - y) / step)
    const x0 = (x + endX - (cols - 1) * step - size) / 2
    const y0 = (y + endY - (rows - 1) * step - size) / 2
    for (let col = 0; col < cols; col++) {
      for (let row = 0; row < rows; row++) {
        ctx.fillRect(x0 + col * step, y0 + row * step, size, size)
      }
    }
  }

  /**
   * The rails and rules of ogimg's own pages. Where they cross sits a small
   * open square, so the lines stop at its edge.
   */
  function crossings(rules: number[]) {
    const size = mark * 1.3
    const nodes = rules.flatMap((y) => [left, right].map((x) => ({ x, y })))
    const square = (path: Path2D, x: number, y: number) =>
      path.roundRect(x - size / 2, y - size / 2, size, size, size * 0.28)
    ctx.save()
    const outside = new Path2D()
    outside.rect(0, 0, w, h)
    for (const { x, y } of nodes) square(outside, x, y)
    ctx.clip(outside, 'evenodd')
    vertical(left)
    vertical(right)
    for (const y of rules) line(left, y, right, y)
    ctx.restore()
    ctx.setLineDash([])
    ctx.lineWidth = weight * 1.3
    ctx.globalAlpha = Math.min(1, alpha * 1.9)
    for (const { x, y } of nodes) {
      const node = new Path2D()
      square(node, x, y)
      ctx.stroke(node)
    }
  }

  switch (id) {
    case 'sections':
      crossings([top * 2.4, h - top * 2.4])
      break
    case 'page':
      crossings([h * 0.7])
      break
    // A fine grid with a cross at every fourth line, and one in the middle.
    case 'drafting': {
      ctx.globalAlpha = alpha * 0.34
      for (let x = (w / 2) % step; x <= w; x += step) vertical(x)
      for (let y = (h / 2) % step; y <= h; y += step) horizontal(y)
      ctx.globalAlpha = alpha
      const gap = step * 4
      const arm = step * 0.25
      for (let x = (w / 2) % gap; x <= w; x += gap)
        for (let y = (h / 2) % gap; y <= h; y += gap) {
          ctx.fillRect(x - arm, y - weight / 2, arm * 2, weight)
          ctx.fillRect(x - weight / 2, y - arm, weight, arm * 2)
        }
      break
    }
    case 'hairline': {
      const x = mx + w * 0.1
      const y = my + h * 0.14
      vertical(x)
      vertical(w - x)
      horizontal(y)
      horizontal(h - y)
      dots(0, y, x, h - y)
      dots(w - x, y, w, h - y)
      break
    }
    case 'rails':
      horizontal(top)
      horizontal(bottom)
      for (const x of [left, right]) {
        vertical(x)
        vertical(x + (x === left ? step : -step))
        for (const y of [top, bottom]) {
          ctx.fillRect(x - mark / 2, y - mark / 2, mark, mark)
        }
      }
      break
    case 'corners':
      for (const x of [left, right]) {
        for (const y of [top, bottom]) {
          const dx = x === left ? 1 : -1
          const dy = y === top ? 1 : -1
          line(x, y, x + dx * w * 0.12, y)
          line(x, y, x, y + dy * h * 0.18)
          dots(
            x === left ? 0 : x,
            y === top ? 0 : y,
            x === left ? x : w,
            y === top ? y : h,
          )
        }
      }
      break
    case 'split': {
      const x = right - w * 0.22
      vertical(x)
      horizontal(top)
      line(x, bottom, w, bottom)
      dots(x, top, w, bottom)
      cross(x, top)
      cross(x, bottom)
      break
    }
    case 'ledger': {
      const x = mx * 0.75
      vertical(x)
      horizontal(top + my * 0.5)
      horizontal(bottom)
      for (let i = 1; i * step < h; i++) {
        const length = Math.min(x * 0.8, mark * (i % 5 === 0 ? 2 : 0.8))
        ctx.fillRect(x - length, i * step, length, weight)
      }
      line(right, bottom, right, h)
      break
    }
    case 'columns':
      for (const x of [left, right]) {
        vertical(x)
        for (let offset = step; offset < mx; offset += step) {
          ctx.globalAlpha = alpha * (1 - offset / mx)
          vertical(x + (x === left ? -offset : offset))
        }
        ctx.globalAlpha = alpha
        cross(x, top)
        cross(x, bottom)
      }
      break
    case 'frame': {
      const inset = Math.min(mx, my)
      ctx.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset)
      for (const x of [inset, w - inset]) {
        for (const y of [inset, h - inset]) cross(x, y)
      }
      for (let i = 0; i * step < w / 2 - inset; i++) {
        const length = mark * (i % 5 === 0 ? 1.5 : 0.6)
        for (const x of i ? [w / 2 - i * step, w / 2 + i * step] : [w / 2]) {
          ctx.fillRect(x - weight / 2, 0, weight, length)
          ctx.fillRect(x - weight / 2, h - length, weight, length)
        }
      }
      break
    }
    case 'panels': {
      const x = w * 0.25 + mx
      const y = h * 0.12 + my
      horizontal(y)
      horizontal(h - y)
      line(x, 0, x, y)
      line(w - x, h - y, w - x, h)
      dots(0, 0, x, y)
      dots(w - x, h - y, w, h)
      break
    }
    case 'baseline':
      for (let offset = 0; offset < my * 1.8; offset += step) {
        ctx.globalAlpha = alpha * (1 - offset / (my * 1.8))
        horizontal(my * 1.8 - offset)
        horizontal(h - my * 1.8 + offset)
      }
      break
    case 'compass': {
      const x = right - w * 0.1
      const radius = Math.min((w - x) * 0.85, h * 0.36)
      vertical(x)
      line(x - radius * 1.15, h / 2, w, h / 2)
      for (const r of [radius, radius * 0.62]) {
        ctx.beginPath()
        ctx.arc(x, h / 2, r, 0, Math.PI * 2)
        ctx.stroke()
      }
      const count = Math.max(8, Math.round((Math.PI * radius) / step) * 4)
      for (let i = 0; i < count; i++) {
        const angle = (i * 2 * Math.PI) / count
        const r = radius * 0.93
        ctx.fillRect(
          x + r * Math.cos(angle) - weight,
          h / 2 + r * Math.sin(angle) - weight,
          weight * 2,
          weight * 2,
        )
      }
      cross(x, h / 2)
      break
    }
  }
  ctx.restore()
}
