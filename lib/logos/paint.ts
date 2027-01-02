import { luminance } from '../editor/color'

export type Tone = 'light' | 'dark'

/** What a logo has to stand out from: a light page or a dark one. */
const inks: Record<Tone, string> = { light: '#0b0b0d', dark: '#ffffff' }

const named: Record<string, string> = {
  black: '#000000',
  white: '#ffffff',
}
const colored =
  /(\b(?:fill|stroke|stop-color)\s*[=:]\s*["']?\s*)(#[\da-f]{3,8}|[a-z]+\b(?:\([^)]*\))?)/gi
/** Shapes that only cut others have colors nobody sees. */
const cutters = /<(mask|clipPath|filter)\b[\s\S]*?<\/\1>/gi

/** From 0 to 1. Gradients and colors by name are in between, so they stay. */
function lightOf(color: string) {
  const name = color.toLowerCase()
  const hex = named[name] ?? name
  if (!hex.startsWith('#')) return 0.4
  // The fourth of four digits is how clear it is.
  return luminance(hex.length === 5 ? hex.slice(0, 4) : hex)
}

/** Something white is already on something dark. */
const whiteFill = /fill\s*[=:]\s*["']?(#fff(?:fff)?|white)\b/i

/** Words that are not a color. */
const noColor = /^(none|inherit|transparent)$/i

/** Everything that is painted, without the parts that only cut. */
const painted = (svg: string) => svg.replace(cutters, '')

const rootOf = (svg: string) => svg.match(/<svg\b[^>]*>/i)?.[0] ?? ''

/** Puts every color where it is used, in place of what the page would say. */
function settle(svg: string) {
  const own = rootOf(svg).match(/\scolor\s*=\s*["']([^"']+)/i)?.[1]
  return (
    svg
      // Some follow the theme of the computer. Here the page decides.
      .replace(
        /@media\s*\(prefers-color-scheme[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/gi,
        '',
      )
      .replace(/currentcolor/gi, own ?? '#000000')
  )
}

/** True when something has no color of its own, which makes it black. */
function hasPlainInk(svg: string) {
  if (/\sfill\s*=|\sstyle=/i.test(rootOf(svg))) return false
  if (/<g\b[^>]*\sfill\s*=/i.test(svg)) return false
  const shapes = svg.match(/<(path|circle|rect|polygon|ellipse)\b[^>]*>/gi)
  return Boolean(
    shapes?.some((shape) => !/\s(fill|class|style|stroke)\s*=/i.test(shape)),
  )
}

/** A name next to a symbol. It is never the tile that a symbol sits on. */
function isWide(svg: string) {
  const box = rootOf(svg).match(/viewBox\s*=\s*["']([^"']*)/i)?.[1]
  const [, , width, height] =
    box
      ?.trim()
      .split(/[\s,]+/)
      .map(Number) ?? []
  return width > height * 1.4
}

/** How light each color in a logo is, from 0 to 1. */
const lightsOf = (svg: string) => [
  ...[...painted(svg).matchAll(colored)]
    .filter(([, , color]) => !noColor.test(color))
    .map(([, , color]) => lightOf(color)),
  ...(hasPlainInk(svg) ? [0] : []),
]

const sinksInto: Record<Tone, (light: number) => boolean> = {
  light: (light) => light > 0.8,
  dark: (light) => light < 0.05,
}

/** True when no part of a logo is as light, or as dark, as the page. */
export const isVisible = (svg: string, tone: Tone) =>
  !lightsOf(settle(svg)).some(sinksInto[tone])

/**
 * Keeps a logo visible. One in nothing but black turns white on a dark page,
 * and the other way around. Dark letters next to a colored symbol turn white
 * too, and a dark tile with a symbol on it stays what it is.
 */
export function paintFor(tone: Tone, source: string) {
  const svg = settle(source)
  const plain = hasPlainInk(svg)
  const lights = lightsOf(svg)
  const isLost = sinksInto[tone]
  const lost = lights.filter(isLost).length
  const letters = tone === 'dark' && isWide(svg) && !whiteFill.test(svg)
  if (!lost || (lost < lights.length && !letters)) return svg
  const ink = inks[tone]
  const repaint = (text: string) =>
    text.replace(colored, (all, before, color) =>
      !noColor.test(color) && isLost(lightOf(color)) ? `${before}${ink}` : all,
    )
  let result = ''
  let end = 0
  for (const { 0: cutter, index } of svg.matchAll(cutters)) {
    result += repaint(svg.slice(end, index)) + cutter
    end = index + cutter.length
  }
  result += repaint(svg.slice(end))
  return plain ? result.replace(/<svg\b/i, `<svg fill="${ink}"`) : result
}

const side = 1024

/** A square file that a canvas can draw, with the logo in its middle. */
export function square(svg: string) {
  return svg.replace(/<svg\b[^>]*>/i, (root) => {
    const of = (name: string) =>
      root.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1]
    const box =
      of('viewBox') ??
      `0 0 ${Number.parseFloat(of('width') ?? '24')} ${Number.parseFloat(of('height') ?? '24')}`
    const rest = root
      .slice(4, -1)
      .replace(
        /\s(width|height|viewBox|preserveAspectRatio|xmlns)\s*=\s*(["'])[\s\S]*?\2/gi,
        '',
      )
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="${box}"${rest}>`
  })
}
