import { getAsset } from '../editor/assets'
import { hexToRgb } from '../editor/color'
import { galleryPath, isGallery } from '../editor/gallery'
import { isLayout } from '../editor/print-layouts'
import type { Backdrop, Effect } from '../editor/types'
import { artworkAsset, drawArtwork, isArtwork } from './artwork'
import { drawField, drawTone, effectGrid, imageField } from './effects'
import { drawGradient, drawWallpaper } from './gradient'
import { smoothstep } from './noise'
import { drawPattern } from './pattern'
import { drawPrintLayout } from './print-layouts'
import { clearance, sampleScene } from './scenes'
import {
  blurSurface,
  type Context,
  coverCrop,
  createSurface,
  createSurfaceCache,
  type Surface,
  shrink,
} from './surface'

const cache = createSurfaceCache(40_000_000)

function drawPhoto(
  ctx: Context,
  backdrop: Backdrop,
  width: number,
  height: number,
  scale: number,
) {
  const image = getAsset(backdropAsset(backdrop))
  if (!image) return
  const crop = coverCrop(
    { width: image.naturalWidth, height: image.naturalHeight },
    width,
    height,
  )
  const photo = blurSurface(
    shrink(image, width * scale, height * scale, crop),
    backdrop.blur * scale,
  )
  const effect = backdrop.kind === 'image' ? backdrop.effect : backdrop.print
  if (effect && effect.kind !== 'none')
    printPicture(ctx, photo, effect, width, height)
  else ctx.drawImage(photo, 0, 0, width, height)
}

/** Shows a finished picture as dots, cells or characters. */
function printPicture(
  ctx: Context,
  picture: Surface,
  effect: Effect,
  width: number,
  height: number,
) {
  const { cols, rows } = effectGrid(effect, width, height)
  const pixels = shrink(picture, cols, rows)
    .getContext('2d')
    ?.getImageData(0, 0, cols, rows).data
  if (!pixels) return
  const field = imageField(pixels, cols, rows, effect)
  drawField(ctx, field, effect, width, height)
}

/**
 * Paints a scene. An artwork keeps its own brushwork when the print style is
 * smooth. Any other style first reads its tones, then prints them.
 */
function drawScene(
  ctx: Context,
  backdrop: Backdrop,
  width: number,
  height: number,
) {
  const { scene, effect } = backdrop
  const smooth = effect.kind === 'none'
  if (!isLayout(scene) && !isArtwork(scene)) {
    const grid = effectGrid(
      // Smooth tones hold up at a third of the size, and load faster.
      smooth ? { ...effect, cell: Math.max(3, width / 480) } : effect,
      width,
      height,
    )
    const density = sampleScene(
      scene,
      grid.cols,
      grid.rows,
      width / height,
      backdrop,
    )
    const field = { ...grid, density }
    if (smooth) drawTone(ctx, field, effect, width, height)
    else drawField(ctx, field, effect, width, height)
    return
  }
  if (isLayout(scene) || smooth) {
    if (effect.paper) {
      ctx.fillStyle = effect.paper
      ctx.fillRect(0, 0, width, height)
    }
    if (isLayout(scene)) {
      drawPrintLayout(ctx, scene, width, height, effect.ink, backdrop.layout)
    } else {
      drawArtwork(ctx, scene, effect.ink, width, height, {
        ...backdrop,
        paper: effect.paper,
      })
    }
    drawClearing(ctx, backdrop.clear, effect.paper, width, height)
    return
  }
  const { canvas, ctx: proof } = createSurface(width, height)
  proof.fillStyle = '#ffffff'
  proof.fillRect(0, 0, width, height)
  drawArtwork(proof, scene, '#000000', width, height, {
    ...backdrop,
    paper: '#ffffff',
  })
  drawClearing(proof, backdrop.clear, '#ffffff', width, height)
  const { cols, rows } = effectGrid(effect, width, height)
  const pixels = shrink(canvas, cols, rows)
    .getContext('2d')
    ?.getImageData(0, 0, cols, rows).data
  if (!pixels) return
  const density = Float32Array.from(
    { length: cols * rows },
    (_, i) => 1 - pixels[i * 4] / 255,
  )
  drawField(ctx, { cols, rows, density }, effect, width, height)
}

/** Fades a picture into a color on the side that stays clear. */
function drawClearing(
  ctx: Context,
  clear: Backdrop['clear'],
  color: string,
  width: number,
  height: number,
) {
  if (clear === 'none' || !color) return
  const across = clear === 'left' || clear === 'right'
  const paint = ctx.createLinearGradient(
    0,
    0,
    across ? width : 0,
    across ? 0 : height,
  )
  const [r, g, b] = hexToRgb(color)
  for (let i = 0; i <= 16; i++) {
    const at = i / 16
    const alpha = 1 - clearance(clear, at, at)
    paint.addColorStop(at, `rgba(${r},${g},${b},${alpha})`)
  }
  ctx.fillStyle = paint
  ctx.fillRect(0, 0, width, height)
}

let grainTile: Surface | undefined

function drawGrain(
  ctx: Context,
  amount: number,
  width: number,
  height: number,
) {
  if (!amount) return
  if (!grainTile) {
    const { canvas, ctx: tile } = createSurface(256, 256)
    const image = tile.createImageData(256, 256)
    // Seeded, so the preview and the export share the same speckles.
    let seed = 173
    for (let i = 0; i < image.data.length; i += 4) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      image.data.fill(seed >>> 24, i, i + 3)
      image.data[i + 3] = 255
    }
    tile.putImageData(image, 0, 0)
    grainTile = canvas
  }
  const pattern = ctx.createPattern(grainTile, 'repeat')
  if (!pattern) return
  ctx.save()
  ctx.globalAlpha = (amount / 100) * 0.55
  ctx.globalCompositeOperation = 'overlay'
  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

function drawVignette(
  ctx: Context,
  amount: number,
  width: number,
  height: number,
) {
  if (!amount) return
  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.scale(width / 2, height / 2)
  const paint = ctx.createRadialGradient(0, 0, 0.35, 0, 0, 1.42)
  for (let i = 0; i <= 6; i++) {
    const at = i / 6
    paint.addColorStop(
      at,
      `rgba(4,4,12,${(amount / 100) * smoothstep(0, 1, at)})`,
    )
  }
  ctx.fillStyle = paint
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

/** The picture a backdrop needs before it can be painted, if any. */
export function backdropAsset({ kind, asset, scene, wallpaper }: Backdrop) {
  if (kind === 'wallpaper' && isGallery(wallpaper))
    return galleryPath(wallpaper)
  return kind === 'image' ? asset : kind === 'scene' ? artworkAsset(scene) : ''
}

export function drawBackdrop(
  ctx: Context,
  backdrop: Backdrop,
  width: number,
  height: number,
  scale: number,
) {
  const { light, lightOpacity, ...look } = backdrop
  const asset = backdropAsset(backdrop)
  const ready = !asset || Boolean(getAsset(asset))
  const key = [width, height, scale, ready, JSON.stringify(look)].join('|')
  const raster = cache(key, () => {
    const { canvas, ctx: paint } = createSurface(width * scale, height * scale)
    const density = canvas.width / width
    paint.scale(density, canvas.height / height)
    if (backdrop.kind === 'solid') {
      paint.fillStyle = backdrop.color
      paint.fillRect(0, 0, width, height)
    } else if (backdrop.kind === 'gradient') {
      drawGradient(paint, backdrop.gradient, width, height, density)
    } else if (backdrop.kind === 'wallpaper' && !asset) {
      const { print } = backdrop
      if (print && print.kind !== 'none') {
        const proof = createSurface(width, height)
        drawWallpaper(proof.ctx, backdrop, width, height, 1)
        printPicture(paint, proof.canvas, print, width, height)
      } else drawWallpaper(paint, backdrop, width, height, density)
    } else if (backdrop.kind === 'image' || backdrop.kind === 'wallpaper') {
      drawPhoto(paint, backdrop, width, height, scale)
      drawClearing(paint, backdrop.clear, backdrop.color, width, height)
    } else if (backdrop.kind === 'scene') {
      drawScene(paint, backdrop, width, height)
    }
    drawPattern(paint, backdrop, width, height)
    if (backdrop.kind !== 'none') {
      drawGrain(paint, backdrop.grain, width, height)
      drawVignette(paint, backdrop.vignette, width, height)
    }
    return canvas
  })
  ctx.drawImage(raster, 0, 0, width, height)
}
