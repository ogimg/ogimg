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
import { InkPairs } from './ink-pairs'

const kinds: EffectKind[] = ['none', 'dither', 'diffuse', 'halftone', 'ascii']

type EffectFieldsProps = {
  effect: Effect
  onChange: (effect: Effect, mergeKey?: string) => void
}

/** Prints a picture as dots, pixels or characters. */
export function EffectFields({ effect, onChange }: EffectFieldsProps) {
  return (
    <>
      <Segmented
        label="Effect"
        value={effect.kind}
        options={kinds.map((kind) => ({
          value: kind,
          label: kind === 'none' ? 'Off' : effectNames[kind],
        }))}
        onChange={(kind) => onChange({ ...effect, kind })}
      />
      <EffectSettings effect={effect} onChange={onChange} />
    </>
  )
}

/** What can be changed once an effect is on. */
export function EffectSettings({ effect, onChange }: EffectFieldsProps) {
  const set = (patch: Partial<Effect>, key?: string) =>
    onChange({ ...effect, ...patch }, key)
  const { kind, color } = effect
  if (kind === 'none') return null
  return (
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
        checked={color}
        onChange={(next) => set({ color: next })}
      />
      {!color && <InkPairs value={effect} onChange={set} />}
      {(!color || kind === 'halftone' || kind === 'ascii') && (
        <Row className={color ? 'grid-cols-1' : undefined}>
          {!color && (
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
  )
}
