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
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import {
  cloneDesign,
  createDesign,
  createImage,
  createMark,
  createText,
  sceneBackdrop,
} from '@/lib/editor/create'
import { framedHeight } from '@/lib/editor/frames'
import { samples } from '@/lib/editor/samples'
import { saveDesign } from '@/lib/editor/storage'
import type { Design } from '@/lib/editor/types'
import { prepareDesign } from '@/lib/render'
import { fieldIds } from '@/lib/render/scenes'
import { playSound } from '@/lib/sound'
import { pageInks, useInk } from './ink'

const screenshot = createImage({
  ...samples.board,
  name: 'Picture',
  x: 858,
  y: 356,
  width: 610,
  frame: 'glass',
  edge: 13,
  edgeOpacity: 42,
  radius: 18,
  shadow: 46,
  tiltX: 8,
  tiltY: -16,
  rotation: 2,
})

const starter = createDesign({
  name: 'Playground',
  backdrop: sceneBackdrop('clouds', pageInks[0].light, '#f8f9fb', {
    seed: 9.4,
    density: 50,
    clear: 'left',
  }),
  layers: [
    createMark({
      mark: 'ring',
      name: 'Logo',
      x: 108,
      y: 108,
      width: 64,
      height: 64,
      color: '#0b0b0d',
    }),
    createText({
      text: 'Your next\nlink preview',
      x: 74,
      y: 356,
      size: 82,
      weight: 580,
      lineHeight: 0.98,
    }),
    { ...screenshot, height: framedHeight(screenshot) },
  ],
})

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

/** The real editor canvas, set into the page. */
export function Playground() {
  const [design, setDesign] = useState<Design | null>(null)
  useEffect(() => {
    let current = true
    prepareDesign(starter).then((next) => current && setDesign(next))
    return () => {
      current = false
    }
  }, [])

  return (
    <div className="focus-in relative z-10 mx-auto grid w-full max-w-[1000px] justify-items-center gap-5 px-3 pb-20 [--i:9] md:px-6 md:pb-28">
      <div className="relative w-full rounded-[clamp(18px,2.6vw,30px)] bg-panel p-2 shadow-float md:p-2.5">
        <div className="aspect-[1200/630] w-full rounded-[clamp(12px,1.9vw,21px)] bg-tile">
          {design && (
            <EditorProvider design={design}>
              <Stage embedded className="size-full rounded-[inherit]" />
              <div className="absolute inset-x-0 top-full mt-5 flex justify-center">
                <Controls />
              </div>
            </EditorProvider>
          )}
        </div>
      </div>
      <div className="h-[54px] max-sm:h-[104px]" />
      <p className="text-center text-muted-foreground text-sm">
        This is the real canvas. Drag a layer, pull a corner, or double-click
        the headline.
      </p>
    </div>
  )
}
