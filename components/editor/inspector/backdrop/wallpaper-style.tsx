'use client'

import { useMemo } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Tile, TileGrid } from '@/components/fields'
import { noEffect } from '@/lib/editor/create'
import { effectNames } from '@/lib/editor/presets'
import type { Backdrop, Effect } from '@/lib/editor/types'
import { useEditor } from '../../context'
import { EffectSettings } from '../effect-fields'
import { thumb } from './thumb'

/** How each style starts, with the wallpaper's own colors. */
const styles: Effect[] = [
  noEffect,
  { ...noEffect, kind: 'dither', color: true },
  { ...noEffect, kind: 'diffuse', color: true },
  { ...noEffect, kind: 'halftone', cell: 6, color: true },
  {
    ...noEffect,
    kind: 'ascii',
    color: true,
    ink: '#f4f4f6',
    paper: '#09090a',
  },
]

/** The wallpaper on the canvas, as painted or in one of the print styles. */
export function WallpaperStyle({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { print = noEffect } = backdrop
  const { kind, wallpaper, gradient, studio, seed, depth, zoom } = backdrop
  const tiles = useMemo(
    () =>
      styles.map((style) => ({
        style,
        // Coarser than on the canvas, or a small tile would not show it.
        design: thumb({
          ...{ kind, wallpaper, gradient, studio, seed, depth, zoom },
          print: { ...style, cell: style.kind === 'ascii' ? 15 : 12 },
        }),
      })),
    [kind, wallpaper, gradient, studio, seed, depth, zoom],
  )
  return (
    <>
      <TileGrid columns={5}>
        {tiles.map(({ style, design }) => (
          <Tile
            key={style.kind}
            label={style.kind === 'none' ? 'Plain' : effectNames[style.kind]}
            selected={print.kind === style.kind}
            onSelect={() => update({ print: style })}
          >
            <DesignPreview design={design} width={240} fixed label="" />
          </Tile>
        ))}
      </TileGrid>
      <EffectSettings
        effect={print}
        onChange={(next, key) => update({ print: next }, key)}
      />
    </>
  )
}
