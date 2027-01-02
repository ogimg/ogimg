'use client'

import { Segmented } from '@/components/fields'
import type { Backdrop } from '@/lib/editor/types'
import { useEditor } from '../../context'

/** Keeps one side of a busy backdrop empty, so text can be read there. */
export function ClearSide({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  return (
    <div className="grid gap-1.5">
      <span className="px-1 pt-1 text-muted-foreground text-xs">
        Keep clear for text
      </span>
      <Segmented
        label="Keep clear for text"
        value={backdrop.clear}
        options={[
          { value: 'none', label: 'Off' },
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' },
          { value: 'top', label: 'Top' },
          { value: 'bottom', label: 'Base', title: 'Bottom' },
        ]}
        onChange={(clear) => update({ clear })}
      />
    </div>
  )
}
