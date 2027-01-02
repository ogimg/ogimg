import type { Backdrop, CraftId, WallpaperId } from '../../editor/types'
import { type Context, createSurface } from '../surface'
import { board, type Maker, makeBench } from './kit'
import { beads, organ, ribbon, stage, weave } from './objects'
import { arches, paper, pleats, quarry, scales } from './paper'
import { mosaic, overprint } from './print'

const makers: Record<CraftId, Maker> = {
  paper,
  ribbon,
  organ,
  overprint,
  pleats,
  stage,
  beads,
  quarry,
  weave,
  mosaic,
  arches,
  scales,
}

export const isCraft = (id: WallpaperId): id is CraftId => id in makers

/**
 * Wallpapers that look made by hand: cut paper, thread, beads and ink. Each
 * is drawn in the backdrop's own colors, so new colors remake it.
 */
export function drawCraft(
  ctx: Context,
  craft: CraftId,
  backdrop: Backdrop,
  width: number,
  height: number,
) {
  // Render fine curves and repeated edges at double resolution, then
  // downsample once. Larger exports already have enough samples.
  const { width: w, height: h } = ctx.canvas
  if (w * h <= 1_000_000 && Math.max(w, h) <= 2048) {
    const proof = createSurface(w * 2, h * 2)
    proof.ctx.scale((2 * w) / width, (2 * h) / height)
    paintCraft(proof.ctx, craft, backdrop, width, height)
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(proof.canvas, 0, 0, w, h)
    ctx.restore()
    return
  }
  paintCraft(ctx, craft, backdrop, width, height)
}

function paintCraft(
  ctx: Context,
  craft: CraftId,
  { depth, seed, zoom, gradient }: Backdrop,
  width: number,
  height: number,
) {
  const cover =
    Math.max(width / board.width, height / board.height) *
    Math.max(1, zoom / 100)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, width, height)
  ctx.clip()
  ctx.translate(width / 2, height / 2)
  ctx.scale(cover, cover)
  ctx.translate(-board.width / 2, -board.height / 2)
  const colors = gradient.stops.length > 1 ? gradient.stops : ['#fff', '#000']
  makers[craft](makeBench(ctx, { colors, seed, depth: depth / 60 }))
  ctx.restore()
}
