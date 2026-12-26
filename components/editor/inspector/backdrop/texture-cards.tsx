'use client'

import { Grid3x3, SunDim } from 'lucide-react'
import { Card, ColorField, Segmented, SliderField } from '@/components/fields'
import type { Backdrop } from '@/lib/editor/types'
import { useEditor } from '../../context'

const patterns: { value: Backdrop['pattern']; label: string }[] = [
  { value: 'none', label: 'Off' },
  { value: 'dots', label: 'Dots' },
  { value: 'grid', label: 'Grid' },
  { value: 'lines', label: 'Lines' },
  { value: 'cross', label: 'Plus' },
  { value: 'rails', label: 'Rails' },
]

const lights: { value: Backdrop['light']; label: string }[] = [
  { value: 'none', label: 'Off' },
  { value: 'window', label: 'Window' },
  { value: 'blinds', label: 'Blinds' },
  { value: 'leaves', label: 'Leaves' },
  { value: 'glow', label: 'Glow' },
]

const nameOf = <T,>(options: { value: T; label: string }[], value: T) =>
  options.find((option) => option.value === value)?.label

export function PatternCard({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { pattern } = backdrop
  return (
    <Card
      folded
      id="pattern"
      title="Pattern"
      icon={Grid3x3}
      summary={nameOf(patterns, pattern)}
    >
      <Segmented
        label="Pattern"
        value={pattern}
        options={patterns}
        onChange={(next) => update({ pattern: next })}
      />
      {pattern !== 'none' && (
        <>
          <SliderField
            label="Strength"
            value={backdrop.patternOpacity}
            reset={16}
            unit="%"
            onChange={(patternOpacity) =>
              update({ patternOpacity }, 'pattern-opacity')
            }
          />
          {pattern !== 'rails' && (
            <SliderField
              label="Spacing"
              value={backdrop.patternSize}
              min={12}
              max={120}
              reset={28}
              unit=" px"
              onChange={(patternSize) =>
                update({ patternSize }, 'pattern-size')
              }
            />
          )}
          <ColorField
            label="Color"
            value={backdrop.patternColor}
            onChange={(patternColor) =>
              update({ patternColor }, 'pattern-color')
            }
          />
        </>
      )}
    </Card>
  )
}

export function LightCard({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { light, grain, vignette } = backdrop
  const active = [
    light !== 'none' && nameOf(lights, light),
    grain > 0 && 'Grain',
    vignette > 0 && 'Vignette',
  ].filter(Boolean)
  return (
    <Card
      folded
      id="light"
      title="Light and grain"
      icon={SunDim}
      summary={active.join(', ') || 'Off'}
    >
      <Segmented
        label="Light"
        value={light}
        options={lights}
        onChange={(next) => update({ light: next })}
      />
      {light !== 'none' && (
        <SliderField
          label="Light"
          value={backdrop.lightOpacity}
          reset={40}
          unit="%"
          onChange={(lightOpacity) => update({ lightOpacity }, 'light')}
        />
      )}
      <SliderField
        label="Grain"
        value={grain}
        reset={0}
        unit="%"
        onChange={(next) => update({ grain: next }, 'grain')}
      />
      <SliderField
        label="Vignette"
        value={vignette}
        reset={0}
        unit="%"
        onChange={(next) => update({ vignette: next }, 'vignette')}
      />
    </Card>
  )
}
