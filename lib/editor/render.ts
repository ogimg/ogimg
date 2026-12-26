import { frameBounds } from './layout'
import { paintPattern } from './patterns'
import type { Design } from './types'
import { drawText } from './typography'

const images = new Map<string, Promise<HTMLImageElement>>()
const backgrounds = new Map<string, HTMLCanvasElement>()

function loadImage(source: string) {
  if (!source) return
  const cached = images.get(source)
  if (cached) return cached
  const image = new Image()
  image.src = source
  const loading = image
    .decode()
    .then(() => image)
    .catch(() => {
      images.delete(source)
      throw new Error('The image could not be loaded.')
    })
  if (images.size >= 8) images.delete(images.keys().next().value)
  images.set(source, loading)
  return loading
}

function surface(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

const rgb = (color: string) =>
  [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16))

function alpine(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  design: Design,
) {
  const { width, height } = ctx.canvas
  ctx.drawImage(image, 0, 0, width, height)
  const pixels = ctx.getImageData(0, 0, width, height)
  const ink = rgb(design.accent)
  const paper = rgb(design.paper)
  // Use the print's red channel as an ink mask. The blue ink contains a little red.
  for (let i = 0; i < pixels.data.length; i += 4) {
    const amount =
      (Math.min(1, (255 - pixels.data[i]) / 219) * design.texture) / 100
    for (let channel = 0; channel < 3; channel++) {
      pixels.data[i + channel] =
        paper[channel] + amount * (ink[channel] - paper[channel])
    }
  }
  ctx.putImageData(pixels, 0, 0)
}

function paintBackground(
  ctx: CanvasRenderingContext2D,
  design: Design,
  wallpaper?: HTMLImageElement,
) {
  const { background, paper, accent, texture } = design
  const { width, height } = ctx.canvas
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, width, height)
  if (background === 'solid') return
  if (background === 'image') {
    if (!wallpaper) return
    ctx.globalAlpha = texture / 100
    const scale = Math.max(width / wallpaper.width, height / wallpaper.height)
    const w = wallpaper.width * scale
    const h = wallpaper.height * scale
    ctx.drawImage(wallpaper, (width - w) / 2, (height - h) / 2, w, h)
    ctx.globalAlpha = 1
    return
  }
  if (background === 'gradient') {
    const gradient = ctx.createLinearGradient(0, 0, width, height)
    gradient.addColorStop(0, paper)
    gradient.addColorStop(1, accent)
    ctx.globalAlpha = texture / 100
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
    ctx.globalAlpha = 1
    return
  }
  const key = [background, accent, paper, texture, width, height].join('/')
  let cached = backgrounds.get(key)
  if (!cached) {
    cached = surface(width, height)
    const paint = cached.getContext('2d')
    if (!paint) throw new Error('Canvas is unavailable.')
    if (background === 'alpine') {
      if (wallpaper) alpine(paint, wallpaper, design)
    } else {
      paint.scale(width / 1200, height / 630)
      paintPattern(paint, background, accent, paper, texture)
    }
    if (backgrounds.size >= 10)
      backgrounds.delete(backgrounds.keys().next().value)
    backgrounds.set(key, cached)
  }
  ctx.drawImage(cached, 0, 0)
}

function drawScreenshot(
  ctx: CanvasRenderingContext2D,
  design: Design,
  image: HTMLImageElement,
) {
  const bounds = frameBounds(design, image)
  const { width, height, bar } = bounds
  ctx.save()
  ctx.translate(bounds.x, bounds.y)
  ctx.rotate((design.tilt * Math.PI) / 180)
  ctx.translate(-width / 2, -height / 2)
  ctx.beginPath()
  ctx.roundRect(0, 0, width, height, design.radius)
  ctx.fillStyle = design.frame === 'dark' ? '#29292e' : '#fafafa'
  ctx.shadowColor = 'rgba(10,10,30,0.36)'
  ctx.shadowOffsetY = design.shadow * ctx.getTransform().a * 0.5
  ctx.shadowBlur = design.shadow * ctx.getTransform().a
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.clip()
  if (bar) {
    for (const [i, color] of ['#ff5e58', '#ffbd2e', '#28c940'].entries()) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(bar * (0.6 + 0.48 * i), bar / 2, bar * 0.14, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.drawImage(image, 0, bar, width, height - bar)
  ctx.restore()
}

export async function renderDesign(design: Design, scale = 1) {
  const { background, wallpaper, screenshot, mark, logo } = design
  const source =
    background === 'alpine'
      ? '/alpine.webp'
      : background === 'image'
        ? wallpaper
        : ''
  const [backdrop, image, symbol] = await Promise.all([
    loadImage(source),
    loadImage(screenshot),
    loadImage(mark === 'custom' ? logo : ''),
  ])
  const canvas = surface(
    Math.round(design.width * scale),
    Math.round(design.height * scale),
  )
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is unavailable.')
  paintBackground(ctx, design, backdrop)
  ctx.scale(scale, scale)
  if (image) drawScreenshot(ctx, design, image)
  await drawText(ctx, design, symbol)
  return canvas
}
