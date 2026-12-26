'use client'

import { ChevronDown, CopyPlus, FilePlus2, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { DesignPreview } from '@/components/design-preview'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cloneDesign, createDesign } from '@/lib/editor/create'
import {
  deleteDesign,
  listDesigns,
  type SavedDesign,
  saveDesign,
} from '@/lib/editor/storage'
import type { Design } from '@/lib/editor/types'
import { prepareDesign } from '@/lib/render'
import { playSound } from '@/lib/sound'
import { useEditor, useEditorStore } from '../context'

function age(time: number) {
  const minutes = Math.round((Date.now() - time) / 60_000)
  if (minutes < 1) return 'Just now'
  const format = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
  if (minutes < 60) return format.format(-minutes, 'minute')
  if (minutes < 60 * 24) return format.format(-Math.round(minutes / 60), 'hour')
  if (minutes < 60 * 24 * 7)
    return format.format(-Math.round(minutes / 1440), 'day')
  return new Date(time).toLocaleDateString()
}

/** The design's name, and every other design saved in this browser. */
export function DesignsMenu() {
  const store = useEditorStore()
  const name = useEditor((state) => state.design.name)
  const id = useEditor((state) => state.design.id)
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState<SavedDesign[]>([])

  const refresh = useCallback(
    () => listDesigns().then(setSaved, () => setSaved([])),
    [],
  )
  useEffect(() => {
    if (open) void refresh()
  }, [open, refresh])

  async function show(design: Design) {
    await saveDesign(store.getState().design).catch(() => {})
    store.getState().open(await prepareDesign(design))
    playSound('add')
    setOpen(false)
  }

  async function remove(item: SavedDesign) {
    await deleteDesign(item.id)
    playSound('remove')
    void refresh()
    toast(`Deleted ${item.design.name}`, {
      action: {
        label: 'Undo',
        onClick: () => saveDesign(item.design).then(refresh),
      },
    })
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="min-w-0 max-w-52 px-3 text-foreground"
        >
          <span className="truncate">{name}</span>
          <ChevronDown className="!size-3.5 text-faint" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[340px] p-3">
        <input
          aria-label="Design name"
          value={name}
          onChange={(event) =>
            store
              .getState()
              .update(
                (design) => ({ ...design, name: event.target.value }),
                'rename',
              )
          }
          onBlur={() => {
            if (!name.trim())
              store
                .getState()
                .update((design) => ({ ...design, name: 'Untitled' }))
          }}
          className="h-11 w-full rounded-[14px] bg-tile px-3.5 font-medium text-[13px] outline-offset-0"
        />
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button
            variant="tile"
            className="h-11 rounded-[14px] text-[13px]"
            onClick={() => show(createDesign())}
          >
            <FilePlus2 /> New
          </Button>
          <Button
            variant="tile"
            className="h-11 rounded-[14px] text-[13px]"
            onClick={() => {
              const { design } = store.getState()
              void show(cloneDesign(design, { name: `${design.name} copy` }))
            }}
          >
            <CopyPlus /> Duplicate
          </Button>
        </div>
        {saved.length > 0 && (
          <ul className="scroll-area -mx-1 mt-3 grid max-h-[46dvh] gap-1 px-1">
            {saved.map((item) => (
              <li key={item.id} className="group relative">
                <button
                  type="button"
                  aria-current={item.id === id}
                  onClick={() =>
                    item.id === id ? setOpen(false) : show(item.design)
                  }
                  className="flex w-full items-center gap-3 rounded-2xl p-1.5 pr-11 text-left hover:bg-tile aria-[current=true]:bg-tile"
                >
                  <span className="w-20 shrink-0 overflow-hidden rounded-[10px] shadow-panel">
                    <DesignPreview
                      design={item.design}
                      width={200}
                      label=""
                      className="max-h-14 object-cover"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px]">
                      {item.design.name}
                    </span>
                    <span className="text-faint text-xs">
                      {item.id === id ? 'Open now' : age(item.updatedAt)}
                    </span>
                  </span>
                </button>
                {item.id !== id && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${item.design.name}`}
                    onClick={() => remove(item)}
                    className="-translate-y-1/2 absolute top-1/2 right-1.5 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100"
                  >
                    <Trash2 />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="px-1 pt-3 pb-0.5 text-faint text-xs">
          Saved in this browser only.
        </p>
      </PopoverContent>
    </Popover>
  )
}
