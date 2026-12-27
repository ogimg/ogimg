'use client'

import { Palette, TextCursorInput } from 'lucide-react'
import { Card, ColorField, Swatch } from '@/components/fields'
import type { Layer, TextLayer } from '@/lib/editor/types'
import { useCommands } from '../use-commands'

const isText = (layer: Layer): layer is TextLayer => layer.type === 'text'

/** Every word of the component in one place, so nothing has to be hunted. */
export function ContentCard({ layers }: { layers: Layer[] }) {
  const commands = useCommands()
  const texts = layers.filter(isText)
  if (!texts.length) return null
  return (
    <Card id="group-content" title="Content" icon={TextCursorInput}>
      {texts.map((layer) => (
        <textarea
          key={layer.id}
          aria-label={layer.name}
          rows={layer.text.split('\n').length}
          value={layer.text}
          onChange={(event) =>
            commands.patch(
              [layer.id],
              { text: event.target.value },
              `text-${layer.id}`,
            )
          }
          className="field-sizing-content min-h-11 resize-none rounded-[14px] bg-tile px-3.5 py-3 text-[13px] leading-[1.4] outline-offset-0"
        />
      ))}
    </Card>
  )
}

/** The colors a component uses, from most to least. */
function colorsOf(layers: Layer[]) {
  const counts = new Map<string, number>()
  for (const layer of layers) {
    const used =
      layer.type === 'shape'
        ? [layer.fill, layer.stroke]
        : 'color' in layer
          ? [layer.color]
          : []
    for (const color of used)
      if (color) counts.set(color, (counts.get(color) ?? 0) + 1)
  }
  return [...counts].sort((a, b) => b[1] - a[1]).map(([color]) => color)
}

function recolored(layer: Layer, from: string, to: string): Layer {
  const swap = (color: string) => (color === from ? to : color)
  if (layer.type === 'shape')
    return { ...layer, fill: swap(layer.fill), stroke: swap(layer.stroke) }
  return 'color' in layer ? { ...layer, color: swap(layer.color) } : layer
}

/** Changes a color everywhere the component uses it. */
export function ColorsCard({ layers }: { layers: Layer[] }) {
  const commands = useCommands()
  const colors = colorsOf(layers)
  return (
    <Card
      id="group-colors"
      title="Colors"
      icon={Palette}
      summary={
        <span className="flex gap-1">
          {colors.slice(0, 5).map((color) => (
            <Swatch key={color} color={color} className="size-4" />
          ))}
        </span>
      }
    >
      {colors.map((color, index) => (
        <ColorField
          // biome-ignore lint/suspicious/noArrayIndexKey: the field stays open while its own color changes.
          key={index}
          label={index ? `Color ${index + 1}` : 'Main color'}
          value={color}
          onChange={(next) =>
            commands.recolor(
              layers.map((layer) => recolored(layer, color, next)),
              `group-color-${index}`,
            )
          }
        />
      ))}
    </Card>
  )
}
