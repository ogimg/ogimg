'use client'

import { ScribblePicture } from '@/components/scribble-picture'
import { useView } from '../context'

/** A note in pen above the toolbar, where the empty canvas leaves room for it. */
export function DockHint() {
  const room = useView(
    ({ room, zoom }) => room.height - room.board.height * zoom,
  )
  if (room < 72) return null
  return (
    <div
      aria-hidden
      className="focus-in pointer-events-none flex h-11 select-none items-start gap-1 font-hand text-[19px] text-pen leading-none tracking-[-0.04em] [--i:9] max-lg:hidden [@media(max-height:640px)]:hidden"
    >
      <span className="-rotate-6 mt-1">add things here</span>
      <ScribblePicture drawn id="swoop" className="-scale-x-100 mt-2 h-8" />
    </div>
  )
}
