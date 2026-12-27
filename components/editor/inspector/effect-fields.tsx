'use client'

import {
  ColorField,
  Row,
  Segmented,
  SliderField,
  SwitchField,
} from '@/components/fields'
import { effectNames } from '@/lib/editor/presets'
import type { Effect, EffectKind } from '@/lib/editor/types'

const kinds: EffectKind[] = ['none', 'dither', 'diffuse', 'halftone', 'ascii']

type EffectFieldsProps = {
  effect: Effect
  onChange: (effect: Effect, mergeKey?: string) => void
}

/** Prints a picture as dots, pixels or characters. */
export function EffectFields({ effect, onChange }: EffectFieldsProps) {
  const set = (patch: Partial<Effect>, key?: string) =>
    onChange({ ...effect, ...patch }, key)
  return (
    <>
      <Segmented
        label="Effect"
        value={effect.kind}
        options={kinds.map((kind) => ({
          value: kind,
          label: kind === 'none' ? 'Off' : effectNames[kind],
        }))}
        onChange={(kind) => set({ kind })}
      />
      {effect.kind !== 'none' && (
        <>
          <SliderField
            label="Dot size"
            value={effect.cell}
            min={2}
            max={16}
            reset={4}
            unit=" px"
            onChange={(cell) => set({ cell }, 'effect-cell')}
          />
          <SwitchField
            label="Original colors"
            checked={effect.color}
            onChange={(color) => set({ color })}
          />
          {(!effect.color ||
            effect.kind === 'halftone' ||
            effect.kind === 'ascii') && (
            <Row>
              {!effect.color && (
                <ColorField
                  label="Ink"
                  value={effect.ink}
                  onChange={(ink) => set({ ink }, 'effect-ink')}
                />
              )}
              <ColorField
                label="Paper"
                value={effect.paper}
                clearable
                onChange={(paper) => set({ paper }, 'effect-paper')}
              />
            </Row>
          )}
        </>
      )}
    </>
  )
}
