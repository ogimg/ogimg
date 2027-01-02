'use client'

import { useMemo, useState } from 'react'
import { Segmented, SliderField } from '@/components/fields'
import { useInk } from '@/components/theme/ink'
import { createDesign, defaultBackdrop, noEffect } from '@/lib/editor/create'
import { effectNames } from '@/lib/editor/presets'
import { samples } from '@/lib/editor/samples'
import type { EffectKind } from '@/lib/editor/types'
import { DemoPicture } from './demo-picture'

const effects: EffectKind[] = ['dither', 'diffuse', 'halftone', 'ascii']

export function PrintLab() {
  const { ink } = useInk()
  const [kind, setKind] = useState<EffectKind>('dither')
  const [cell, setCell] = useState(4)
  const design = useMemo(
    () =>
      createDesign({
        name: 'Printed ring',
        width: 1000,
        height: 560,
        backdrop: {
          ...defaultBackdrop,
          kind: 'image',
          asset: samples.ring.asset,
          effect: { ...noEffect, kind, cell, ink: ink.light, paper: '#f8f9fb' },
        },
      }),
    [kind, cell, ink],
  )
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <DemoPicture
        design={design}
        label={`A ring printed with the ${effectNames[kind]} effect`}
        className="aspect-[1000/560]"
      />
      <div className="grid gap-2.5 sm:grid-cols-[1.4fr_1fr]">
        <Segmented
          label="Effect"
          value={kind}
          options={effects.map((value) => ({
            value,
            label: effectNames[value],
          }))}
          onChange={setKind}
        />
        <SliderField
          label="Dot size"
          value={cell}
          min={2}
          max={14}
          reset={4}
          unit=" px"
          onChange={setCell}
        />
      </div>
    </div>
  )
}
