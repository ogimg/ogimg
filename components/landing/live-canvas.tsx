'use client'

import { ArrowUpRight, Shuffle, Type } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  EditorProvider,
  useEditor,
  useEditorStore,
} from '@/components/editor/context'
import { Stage } from '@/components/editor/stage/stage'
import { useCommands } from '@/components/editor/use-commands'
import { useInk } from '@/components/theme/ink'
import { pageInks } from '@/components/theme/page-inks'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { cloneDesign } from '@/lib/editor/create'
import { saveDesign } from '@/lib/editor/storage'
import type { Design } from '@/lib/editor/types'
import { prepareDesign } from '@/lib/render'
import { playSound } from '@/lib/sound'
import { ownCover, randomCover, rearrange } from './own-covers'

function Controls() {
  const store = useEditorStore()
  const commands = useCommands()
  const router = useRouter()
  const { ink, setInk } = useInk()
  const touched = useEditor((state) => state.history.past.length > 0)

  // The print is always in the ink of the page.
  useEffect(() => {
    const { design, updateBackdrop } = store.getState()
    const { effect } = design.backdrop
    if (effect.ink === ink.light) return
    updateBackdrop({ effect: { ...effect, ink: ink.light } })
  }, [ink, store])

  async function shuffle() {
    playSound('toggle')
    const { design, update } = store.getState()
    const cover = randomCover(ink.light, design.backdrop.scene)
    const next = await rearrange(design, cover)
    update(() => next)
  }

  async function open() {
    const design = cloneDesign(store.getState().design, {
      name: 'My first card',
    })
    // Without storage the editor still opens, on its own starter design.
    await saveDesign(design).catch(() => {})
    router.push(`/editor?design=${design.id}`)
  }

  return (
    <div className="flex items-center gap-x-1.5 gap-y-2 max-sm:flex-wrap max-sm:justify-between">
      <div className="flex items-center gap-1.5 max-sm:w-full max-sm:justify-between">
        {pageInks.map((option) => (
          <Tooltip key={option.name} label={option.name}>
            <button
              type="button"
              aria-label={`Print in ${option.name}`}
              aria-pressed={ink.name === option.name}
              onClick={() => {
                setInk(option)
                playSound('select')
              }}
              className="pressable size-7 rounded-[10px] outline-offset-2 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)] aria-pressed:outline-2 aria-pressed:outline-foreground"
              style={{ backgroundColor: option.light }}
            />
          </Tooltip>
        ))}
      </div>
      <p className="flex-1 truncate px-4 text-center text-muted-foreground text-sm max-lg:invisible max-sm:hidden">
        Drag a layer, or double-click the name
      </p>
      <div className="flex items-center gap-0.5">
        <Button variant="ghost" onClick={shuffle}>
          <Shuffle /> Shuffle
        </Button>
        <Tooltip label="Add text">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Add text"
            onClick={() => commands.addText()}
          >
            <Type />
          </Button>
        </Tooltip>
      </div>
      <Button variant="primary" onClick={open} className="group">
        {touched ? 'Keep editing' : 'Open in editor'}
        <ArrowUpRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Button>
    </div>
  )
}

/** The editor's own stage and store, ready to play with. */
export function LiveCanvas() {
  const [design, setDesign] = useState<Design | null>(null)
  useEffect(() => {
    let current = true
    prepareDesign(ownCover).then((next) => current && setDesign(next))
    return () => {
      current = false
    }
  }, [])
  if (!design) return null
  return (
    <EditorProvider design={design}>
      <Stage
        embedded
        className="fade-in-0 size-full animate-in rounded-[inherit] duration-500 ease-out"
      />
      <div className="fade-in-0 absolute inset-x-1 top-full animate-in pt-2.5 duration-500 ease-out md:pt-3">
        <Controls />
      </div>
    </EditorProvider>
  )
}
