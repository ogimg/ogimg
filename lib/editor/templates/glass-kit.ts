import type { Glass, MarkId, ShapeLayer } from '../types'
import { block, clear, icon } from './kit'

/** An app icon: a glass tile with a mark in it. */
export function tile(
  mark: MarkId,
  x: number,
  y: number,
  size: number,
  ink: string,
  glass: Glass,
  patch: Partial<ShapeLayer> = {},
) {
  const inner = size * 0.46
  return [
    block(x, y, size, size, '#ffffff', {
      name: 'Tile',
      radius: size * 0.29,
      glass,
      ...patch,
    }),
    icon(mark, x + (size - inner) / 2, y + (size - inner) / 2, inner, ink),
  ]
}

export const pearl = clear({ edge: 62, bend: 100, frost: 24, tint: 62 })
export const smoke = clear({ edge: 50, bend: 90, frost: 18, tint: 10 })
export const name = { weight: 560, tracking: -0.055 } as const
