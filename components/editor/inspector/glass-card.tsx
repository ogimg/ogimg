'use client'

import { Droplet } from 'lucide-react'
import { Card, SliderField, SwitchField } from '@/components/fields'
import { canBeGlass, clearGlass, glassFor, plates } from '@/lib/editor/glass'
import type { Glass, Layer } from '@/lib/editor/types'
import { centerInk } from '@/lib/render/readable'
import { useEditor, useEditorStore } from '../context'

const settings: { key: keyof Glass; label: string }[] = [
  { key: 'edge', label: 'Edge' },
  { key: 'bend', label: 'Bend' },
  { key: 'frost', label: 'Frost' },
  { key: 'tint', label: 'Tint' },
]

/** Liquid glass for one layer, or for the surfaces of a whole component. */
export function GlassCard({ layers }: { layers: Layer[] }) {
  const store = useEditorStore()
  const updateLayers = useEditor((state) => state.updateLayers)
  const targets =
    layers.length === 1
      ? layers.filter(canBeGlass)
      : [
          ...new Set([
            ...plates(layers),
            ...layers.filter(({ glass }) => glass),
          ]),
        ]
  const ids = targets.map(({ id }) => id)
  const glass = targets.find((layer) => layer.glass)?.glass
  if (!targets.length) return null

  const toggle = (on: boolean) => {
    const ink = centerInk(store.getState().design)
    updateLayers(ids, (layer) => ({
      ...layer,
      glass: !on
        ? undefined
        : layer.type === 'shape'
          ? glassFor(layer, ink)
          : clearGlass,
    }))
  }

  return (
    <Card
      id="glass"
      title="Liquid glass"
      icon={Droplet}
      summary={glass ? 'On' : 'Off'}
    >
      <SwitchField
        label="Make it glass"
        checked={Boolean(glass)}
        onChange={toggle}
      />
      {glass &&
        settings.map(({ key, label }) => (
          <SliderField
            key={key}
            label={label}
            value={glass[key]}
            reset={clearGlass[key]}
            unit="%"
            onChange={(value) =>
              updateLayers(
                ids,
                (layer) =>
                  layer.glass
                    ? { ...layer, glass: { ...layer.glass, [key]: value } }
                    : layer,
                `glass-${key}-${ids[0]}`,
              )
            }
          />
        ))}
    </Card>
  )
}
