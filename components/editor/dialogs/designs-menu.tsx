'use client'

import {
  ChevronDown,
  ChevronRight,
  CopyPlus,
  Eraser,
  FilePlus2,
  FolderOpen,
  Trash2,
} from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { DesignPreview } from '@/components/design-preview'
import { SoundMenu } from '@/components/theme/sound-menu'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Button } from '@/components/ui/button'
import { confirm } from '@/components/ui/confirm'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cloneDesign, createDesign, isBlank } from '@/lib/editor/create'
import {
  deleteDesign,
  listDesigns,
  restoreDesign,
  type SavedDesign,
  saveDesign,
} from '@/lib/editor/storage'
import type { Design } from '@/lib/editor/types'
import { prepareDesign } from '@/lib/render'
import { playSound } from '@/lib/sound'
import { age } from '@/lib/time'
import { useEditor, useEditorStore } from '../context'
import { useCommands } from '../use-commands'

/** How many recent designs the menu lists. The rest are on their own page. */
const recent = 4

/** The design's name, the last few designs, and the way to all of them. */
export function DesignsMenu() {
  const store = useEditorStore()
  const name = useEditor((state) => state.design.name)
  const id = useEditor((state) => state.design.id)
  const blank = useEditor((state) => isBlank(state.design))
  const commands = useCommands()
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
    const sure = await confirm({
      title: `Delete “${item.design.name}”?`,
      description:
        'It is only saved in this browser, so there is no other copy.',
      action: 'Delete',
      designs: [item.design],
    })
    if (!sure) return
    await deleteDesign(item.id)
    playSound('remove')
    void refresh()
    toast(`Deleted ${item.design.name}`, {
      action: {
        label: 'Undo',
        onClick: () => restoreDesign(item).then(refresh),
      },
    })
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="min-w-0 max-w-52 shrink px-3 text-foreground"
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
          <Button
            variant="tile"
            disabled={blank}
            className="col-span-2 h-11 rounded-[14px] text-[13px]"
            onClick={() => {
              commands.clear()
              setOpen(false)
            }}
          >
            <Eraser /> Clear canvas
          </Button>
        </div>
        {saved.length > 0 && (
          <ul className="scroll-area -mx-1 mt-3 grid max-h-[46dvh] gap-1 px-1">
            {saved.slice(0, recent).map((item) => (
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
        <div className="mt-2 border-hairline border-t pt-2">
          <Link
            href="/projects"
            className="flex h-11 items-center gap-2.5 rounded-[14px] px-3 text-[13px] hover:bg-tile"
          >
            <FolderOpen className="size-4 text-muted-foreground" />
            All projects
            <span className="ml-auto text-faint tabular-nums">
              {saved.length}
            </span>
            <ChevronRight className="size-3.5 text-faint" />
          </Link>
          {/* The top bar of a phone has no room for these. */}
          <div className="flex h-11 items-center justify-between pr-1 pl-3 text-[13px] sm:hidden">
            Theme and sound
            <span className="flex">
              <ThemeToggle />
              <SoundMenu />
            </span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
