import { rotate } from '../editor/geometry'
import type { Design, LayerPatch, TextLayer } from '../editor/types'
import { fontFamily, primaryFamily } from '../fonts'
import { type Context, createSurface } from './surface'

type Line = { text: string; width: number }

export type TextLayout = {
  lines: Line[]
  width: number
  height: number
  lineHeight: number
  /** Distance from the top of a line to its baseline. */
  baseline: number
  padX: number
  padY: number
}

let scratch: Context | undefined
const measurer = () => {
  scratch ??= createSurface(1, 1).ctx
  return scratch
}

export const cssFont = (
  layer: Pick<TextLayer, 'font' | 'weight' | 'italic'>,
  size: number,
) =>
  `${layer.italic ? 'italic ' : ''}${layer.weight} ${size}px ${fontFamily(layer.font)}`

const nativeTracking = () => 'letterSpacing' in measurer()

function applyFont(ctx: Context, layer: TextLayer) {
  ctx.font = cssFont(layer, layer.size)
  if (nativeTracking()) ctx.letterSpacing = `${layer.tracking * layer.size}px`
}

/** Visible width, without the trailing gap that letter spacing adds. */
function measure(ctx: Context, layer: TextLayer, text: string) {
  if (!text) return 0
  const gap = layer.tracking * layer.size
  const width = ctx.measureText(text).width
  return nativeTracking()
    ? width - gap
    : width + gap * (Array.from(text).length - 1)
}

function breakLines(ctx: Context, layer: TextLayer, limit: number) {
  const paragraphs = layer.text.split('\n')
  if (limit === Infinity) return paragraphs
  const lines: string[] = []
  for (const paragraph of paragraphs) {
    let line = ''
    for (const word of paragraph.split(' ')) {
      const next = line ? `${line} ${word}` : word
      if (line && measure(ctx, layer, next) > limit) {
        lines.push(line)
        line = word
      } else {
        line = next
      }
      // A single word that is wider than the box breaks between letters.
      while (measure(ctx, layer, line) > limit && line.length > 1) {
        let cut = line.length - 1
        while (cut > 1 && measure(ctx, layer, line.slice(0, cut)) > limit) cut--
        lines.push(line.slice(0, cut))
        line = line.slice(cut)
      }
    }
    lines.push(line)
  }
  return lines
}

export function layoutText(layer: TextLayer): TextLayout {
  const ctx = measurer()
  applyFont(ctx, layer)
  const padX = layer.fill ? layer.size * 0.42 : 0
  const padY = layer.fill ? layer.size * 0.22 : 0
  const limit =
    layer.sizing === 'wrap'
      ? Math.max(1, layer.width - padX * 2) + 0.5
      : Infinity
  const lines = breakLines(ctx, layer, limit).map((text) => ({
    text,
    width: measure(ctx, layer, text),
  }))
  const metrics = ctx.measureText('Hg')
  const ascent = metrics.fontBoundingBoxAscent ?? layer.size * 0.95
  const descent = metrics.fontBoundingBoxDescent ?? layer.size * 0.25
  const lineHeight = layer.size * layer.lineHeight
  const widest = Math.max(layer.size * 0.2, ...lines.map((line) => line.width))
  return {
    lines,
    width: layer.sizing === 'wrap' ? layer.width : widest + padX * 2,
    height: lines.length * lineHeight + padY * 2,
    lineHeight,
    // The same half-leading a browser uses, so in-place editing lines up.
    baseline: (lineHeight - ascent - descent) / 2 + ascent,
    padX,
    padY,
  }
}

const anchorX = { left: -0.5, center: 0, right: 0.5 }

/**
 * Applies a change and remeasures. The aligned edge and the top stay in place,
 * so typing pushes text in the direction a reader expects.
 */
export function refitText(layer: TextLayer, patch: LayerPatch = {}): TextLayer {
  const next = { ...layer, ...patch, type: 'text' } as TextLayer
  const { width, height } = layoutText(next)
  // Templates give the anchor point itself and leave the height at zero.
  const from =
    layer.height === 0
      ? { x: 0, y: 0 }
      : rotate(
          { x: anchorX[next.align] * layer.width, y: -layer.height / 2 },
          layer.rotation,
        )
  const to = rotate(
    { x: anchorX[next.align] * width, y: -height / 2 },
    next.rotation,
  )
  return {
    ...next,
    width,
    height,
    x: next.x + from.x - to.x,
    y: next.y + from.y - to.y,
  }
}

/** Measures any text a template has positioned by its anchor point. */
export function fitDesign(design: Design): Design {
  if (!design.layers.some((l) => l.type === 'text' && l.height === 0))
    return design
  return {
    ...design,
    layers: design.layers.map((layer) =>
      layer.type === 'text' && layer.height === 0 ? refitText(layer) : layer,
    ),
  }
}

export async function loadFont(
  layer: Pick<TextLayer, 'font' | 'weight' | 'italic'>,
) {
  const style = layer.italic ? 'italic ' : ''
  const face = `${style}${layer.weight} 32px ${primaryFamily(layer.font)}`
  await document.fonts.load(face).catch(() => [])
}

export async function loadFonts(design: Design) {
  await Promise.all(
    design.layers.map((layer) =>
      layer.type === 'text'
        ? loadFont(layer)
        : layer.type === 'step'
          ? loadFont({ font: 'host', weight: 600, italic: false })
          : undefined,
    ),
  )
}

export function drawText(ctx: Context, layer: TextLayer) {
  const layout = layoutText(layer)
  const left = -layer.width / 2
  const top = -layer.height / 2
  if (layer.fill) {
    ctx.fillStyle = layer.fill
    ctx.beginPath()
    ctx.roundRect(
      left,
      top,
      layer.width,
      layer.height,
      Math.min(layer.height / 2, layer.size * 0.42),
    )
    ctx.fill()
  }
  applyFont(ctx, layer)
  ctx.fillStyle = layer.color
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  const inner = layer.width - layout.padX * 2
  const factor = { left: 0, center: 0.5, right: 1 }[layer.align]
  layout.lines.forEach((line, index) => {
    const x = left + layout.padX + (inner - line.width) * factor
    const y = top + layout.padY + index * layout.lineHeight + layout.baseline
    if (nativeTracking()) {
      ctx.fillText(line.text, x, y)
      return
    }
    let pen = x
    for (const character of line.text) {
      ctx.fillText(character, pen, y)
      pen += ctx.measureText(character).width + layer.tracking * layer.size
    }
  })
}
