'use client'

import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Segmented, SliderField, Tile, TileGrid } from '@/components/fields'
import {
  palettes,
  type StudioId,
  type StudioSettings,
  shapes,
  studio,
  surfaces,
} from '@/lib/editor/studio'
import type { Backdrop } from '@/lib/editor/types'
import { useEditor } from '../../context'
import { thumb } from './thumb'

const tabs = ['Color', 'Shape', 'Surface'] as const
const options = tabs.map((value) => ({ value, label: value }))

export function StudioControls({
  backdrop,
  id,
}: {
  backdrop: Backdrop
  id: StudioId
}) {
  const update = useEditor((state) => state.updateBackdrop)
  const [tab, setTab] = useState<(typeof tabs)[number]>('Surface')
  const { gradient, seed } = backdrop
  const defaults = studio[id]
  const settings = backdrop.studio ?? defaults.settings
  const { shape, surface } = settings
  const pixel = surface === 'Pixel'
  // Show each option in the current colors. A fixed sample layout keeps the
  // swatches legible and avoids repainting ten canvases on every slider tick.
  const colors = gradient.stops.join()
  const samples = useMemo(() => {
    const sample = (
      label: string,
      patch: Partial<StudioSettings>,
      stops = colors.split(','),
    ) => ({
      label,
      design: thumb(
        {
          kind: 'wallpaper',
          wallpaper: id,
          seed: defaults.seed,
          gradient: { type: 'mesh', angle: 135, stops },
          studio: { ...defaults.settings, shape, surface, ...patch },
        },
        { width: 600, height: 315 },
      ),
    })
    if (tab === 'Shape')
      return shapes.map((value) => sample(value, { shape: value }))
    if (tab === 'Surface')
      return surfaces.map((value) => sample(value, { surface: value }))
    return Object.entries(palettes).map(([label, stops]) =>
      sample(label, {}, stops),
    )
  }, [tab, colors, id, defaults, shape, surface])
  function change(patch: Partial<StudioSettings>, key?: string) {
    update({ studio: { ...settings, ...patch } }, key)
  }

  return (
    <>
      <Segmented
        label="Gradient controls"
        value={tab}
        options={options}
        onChange={setTab}
      />
      <TileGrid columns={tab === 'Surface' ? 3 : 2}>
        {samples.map(({ label, design }) => {
          const sample = design.backdrop
          const selected =
            tab === 'Shape'
              ? shape === label
              : tab === 'Surface'
                ? surface === label
                : colors === sample.gradient.stops.join()
          return (
            <Tile
              wide
              key={label}
              label={label}
              selected={selected}
              onSelect={() => {
                if (tab === 'Color')
                  update({
                    gradient: {
                      ...gradient,
                      stops: sample.gradient.stops,
                      locks: undefined,
                    },
                  })
                else if (tab === 'Shape')
                  change({ shape: sample.studio?.shape })
                else
                  change({
                    surface: sample.studio?.surface,
                    size: 100,
                    strength: 100,
                  })
              }}
            >
              <DesignPreview design={design} width={360} fixed label="" />
            </Tile>
          )
        })}
      </TileGrid>
      {tab === 'Shape' && (
        <>
          <SliderField
            label={shape === 'Linear' ? 'Angle' : 'Variation'}
            min={-180}
            max={180}
            value={Math.round((seed - 10) * 18)}
            reset={Math.round((defaults.seed - 10) * 18)}
            unit="°"
            onChange={(value) => update({ seed: 10 + value / 18 }, 'seed')}
          />
          <SliderField
            label="Spread"
            min={45}
            max={180}
            value={settings.spread}
            reset={defaults.settings.spread}
            unit="%"
            onChange={(spread) => change({ spread }, 'studio-spread')}
          />
          <SliderField
            label="Vertical position"
            min={-45}
            max={45}
            value={settings.shift}
            reset={defaults.settings.shift}
            unit="%"
            onChange={(shift) => change({ shift }, 'studio-shift')}
          />
        </>
      )}
      {tab === 'Surface' && surface !== 'Clean' && (
        <>
          <SliderField
            label={pixel ? 'Pixel size' : 'Texture size'}
            min={pixel ? 10 : 45}
            max={220}
            value={settings.size}
            reset={100}
            unit="%"
            onChange={(size) => change({ size }, 'studio-size')}
          />
          {!['Dither', 'Pixel', 'Halftone'].includes(surface) && (
            <SliderField
              label="Strength"
              max={160}
              value={settings.strength}
              reset={100}
              unit="%"
              onChange={(strength) => change({ strength }, 'studio-strength')}
            />
          )}
        </>
      )}
    </>
  )
}
