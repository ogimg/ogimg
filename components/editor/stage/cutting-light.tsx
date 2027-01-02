import type { CSSProperties } from 'react'
import { frameInsets } from '@/lib/editor/frames'
import type { Box, ImageLayer } from '@/lib/editor/types'
import { useEditor } from '../context'
import { useCutting } from '../cutting'

/**
 * A light that passes over a picture while its background is being removed.
 * It stays on the picture itself, inside any border around it.
 */
export function CuttingLight({
  place,
  zoom,
}: {
  place: (box: Box) => CSSProperties
  zoom: number
}) {
  const busy = useCutting((ids) => ids)
  const layers = useEditor((state) => state.design.layers)
  return layers
    .filter(
      (layer): layer is ImageLayer =>
        layer.type === 'image' && !layer.hidden && busy.has(layer.id),
    )
    .map((layer) => {
      const { top, right, bottom, left } = frameInsets(layer)
      return (
        <div
          key={layer.id}
          aria-hidden
          className="pointer-events-none absolute"
          style={place(layer)}
        >
          <div
            className="passing-light absolute overflow-hidden"
            style={{
              inset: [top, right, bottom, left]
                .map((side) => `${side * zoom}px`)
                .join(' '),
              borderRadius: layer.radius * zoom,
            }}
          />
        </div>
      )
    })
}
