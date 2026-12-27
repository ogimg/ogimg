import type { Backdrop, CraftId, WallpaperId } from '../../editor/types'
import type { Context } from '../surface'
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
