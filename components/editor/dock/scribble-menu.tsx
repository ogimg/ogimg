'use client'

import { useState } from 'react'
import { ScribblePicture } from '@/components/scribble-picture'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { parts } from '@/lib/editor/parts'
import { PartTile } from '../panels/part-tile'
import { ScribbleGrid } from '../scribble-grid'
import { useCommands } from '../use-commands'
import { DockButton } from './button'

const notes = parts.filter(({ group }) => group === 'Notes')
const kinds = [
  { title: 'Arrows', kind: 'arrow' },
  { title: 'Marks', kind: 'mark' },
] as const

/** Handwritten notes, and the arrows and marks that go with them. */
export function ScribbleMenu() {
  const commands = useCommands()
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <DockButton named menu label="Scribbles">
          <ScribblePicture id="hook" className="!h-4" />
        </DockButton>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        sideOffset={14}
        className="max-h-[calc(100dvh-140px)] w-[388px] overflow-y-auto [scrollbar-width:none]"
        // Focus stays on the canvas, so its shortcuts keep working.
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <div className="grid gap-3">
          <div className="grid grid-cols-4 gap-1.5">
            {notes.map((part) => (
              <PartTile
                key={part.id}
                plain
                part={part}
                onPick={() => setOpen(false)}
              />
            ))}
          </div>
          {kinds.map(({ title, kind }) => (
            <section
              key={kind}
              aria-label={title}
              className="grid gap-1.5 border-hairline border-t pt-2.5"
            >
              <h3 className="px-1.5 text-[13px] text-muted-foreground">
                {title}
              </h3>
              <ScribbleGrid
                kind={kind}
                onPick={(id) => {
                  commands.addScribble(id)
                  setOpen(false)
                }}
              />
            </section>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
