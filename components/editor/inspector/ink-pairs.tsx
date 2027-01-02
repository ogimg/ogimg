'use client'

import { inkPairs } from '@/lib/editor/presets'
import type { Effect } from '@/lib/editor/types'

type Inks = Pick<Effect, 'ink' | 'paper'>

/** Ready pairs of ink and paper. */
export function InkPairs({
  value,
  onChange,
}: {
  value: Inks
  onChange: (pair: Inks) => void
}) {
  return (
    <div className="grid grid-cols-8 gap-1.5">
      {inkPairs.map(({ name, ink, paper }) => (
        <button
          key={name}
          type="button"
          title={name}
          aria-label={`${name} ink`}
          aria-pressed={value.ink === ink && value.paper === paper}
          onClick={() => onChange({ ink, paper })}
          className="pressable aspect-square overflow-hidden rounded-full shadow-panel outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-ink"
          style={{
            background: `linear-gradient(135deg, ${ink} 50%, ${paper} 50%)`,
          }}
        />
      ))}
    </div>
  )
}
