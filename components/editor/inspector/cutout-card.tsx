'use client'

import { Eraser, LoaderCircle, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ImageLayer } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { useCutting } from '../cutting'
import { useCommands } from '../use-commands'

/** One press takes the background out of a picture, and another puts it back. */
export function CutoutButton({ layer }: { layer: ImageLayer }) {
  const commands = useCommands()
  const busy = useCutting((ids) => ids.has(layer.id))
  const Icon = busy ? LoaderCircle : layer.cutFrom ? Undo2 : Eraser
  return (
    <div className="pane p-2">
      <Button
        variant="tile"
        aria-busy={busy}
        disabled={busy}
        onClick={() => commands.cutOut(layer.id)}
        className={cn(
          'relative h-11 w-full overflow-hidden rounded-[18px] text-[14px] disabled:opacity-100',
          busy && 'skeleton text-muted-foreground',
        )}
      >
        <Icon className={cn(busy && 'animate-spin')} />
        {busy
          ? 'Removing background'
          : layer.cutFrom
            ? 'Bring background back'
            : 'Remove background'}
      </Button>
    </div>
  )
}
