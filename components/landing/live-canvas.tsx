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
import { fieldIds } from '@/lib/render/scenes'
import { playSound } from '@/lib/sound'
import { ownCover } from './own'

function Controls() {
  const store = useEditorStore()
  const commands = useCommands()
  const router = useRouter()
  const { ink, setInk } = useInk()
  const touched = useEditor((state) => state.history.past.length > 0)

  // The page ink and the card's backdrop always match.
  useEffect(() => {
    const { design, updateBackdrop } = store.getState()
    if (design.backdrop.effect.ink === ink.light) return
    updateBackdrop({
      effect: { ...design.backdrop.effect, ink: ink.light },
    })
  }, [ink, store])

  function shuffle() {
    const { design, updateBackdrop } = store.getState()
    const others = fieldIds.filter((id) => id !== design.backdrop.scene)
    updateBackdrop({
      scene: others[Math.floor(Math.random() * others.length)],
      seed: Math.round(Math.random() * 200) / 10,
    })
    playSound('toggle')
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
    <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-[22px] bg-panel p-1.5 shadow-float">
      <div className="flex items-center gap-1.5 px-1.5">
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
      <span className="mx-1 h-6 w-px bg-hairline max-sm:hidden" />
      <Tooltip label="Shuffle backdrop">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Shuffle backdrop"
          onClick={shuffle}
        >
          <Shuffle />
        </Button>
      </Tooltip>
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
      <Button variant="primary" onClick={open} className="group">
        {touched ? 'Keep editing' : 'Open in editor'}
        <ArrowUpRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Button>
    </div>
  )
}

/** The editor's own stage and store, with ogimg's cover on it. */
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
      <div className="fade-in-0 absolute inset-x-0 top-full mt-5 flex animate-in justify-center duration-500 ease-out">
        <Controls />
      </div>
    </EditorProvider>
  )
}
