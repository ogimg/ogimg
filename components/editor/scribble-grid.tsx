import { ScribblePicture } from '@/components/scribble-picture'
import { scribbleIds, scribbles } from '@/lib/editor/scribbles'
import type { ScribbleId } from '@/lib/editor/types'

/** Drawings to pick from, five to a row. */
export function ScribbleGrid({
  kind,
  value,
  onPick,
}: {
  kind: 'arrow' | 'mark'
  value?: ScribbleId
  onPick: (id: ScribbleId) => void
}) {
  return (
    <div className="grid grid-cols-5 gap-1">
      {scribbleIds
        .filter((id) => scribbles[id].kind === kind)
        .map((id) => (
          <button
            key={id}
            type="button"
            title={scribbles[id].label}
            aria-label={scribbles[id].label}
            aria-pressed={value && value === id}
            onClick={() => onPick(id)}
            className="pressable grid h-10 place-items-center rounded-xl hover:bg-tile aria-pressed:bg-tile-strong"
          >
            <ScribblePicture id={id} className="h-6 w-8" />
          </button>
        ))}
    </div>
  )
}
