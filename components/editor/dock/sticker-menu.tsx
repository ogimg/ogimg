'use client'

import { Smile } from 'lucide-react'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { drawMark, markIds, marks } from '@/lib/render/marks'
import { cn } from '@/lib/utils'
import { useCommands } from '../use-commands'
import { DockButton } from './button'

const emoji = [
  '🚀',
  '✨',
  '🔥',
  '🎉',
  '👋',
  '👀',
  '💡',
  '⚡️',
  '❤️',
  '✅',
  '🧵',
  '🛠️',
  '📦',
  '🐛',
  '🌊',
  '🏔️',
  '🌱',
  '☕️',
]

export function StickerMenu() {
  const commands = useCommands()
  return (
    <Popover>
      <PopoverTrigger asChild>
        <DockButton named menu label="Stickers" icon={Smile} />
      </PopoverTrigger>
      <PopoverContent side="top" sideOffset={14} className="w-[284px]">
        <div className="grid grid-cols-6 gap-1">
          {markIds.map((id) => (
            <PopoverClose
              key={id}
              title={marks[id].label}
              aria-label={`Add ${marks[id].label} icon`}
              onClick={() => commands.addMark(id, marks[id].label)}
              className="pressable grid aspect-square place-items-center rounded-xl hover:bg-tile"
            >
              <MarkPicture id={id} />
            </PopoverClose>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-6 gap-1 border-hairline border-t pt-2">
          {emoji.map((symbol) => (
            <PopoverClose
              key={symbol}
              aria-label={`Add ${symbol}`}
              onClick={() => commands.addEmoji(symbol)}
              className="pressable grid aspect-square place-items-center rounded-xl text-xl hover:bg-tile"
            >
              {symbol}
            </PopoverClose>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Draws an icon with the canvas code, so the menu matches the result. */
export function MarkPicture({
  id,
  className,
}: {
  id: (typeof markIds)[number]
  className?: string
}) {
  return (
    <canvas
      aria-hidden
      width={48}
      height={48}
      className={cn('size-6 dark:invert', className)}
      ref={(canvas) => {
        const ctx = canvas?.getContext('2d')
        if (!ctx) return
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, 48, 48)
        ctx.translate(24, 24)
        drawMark(ctx, id, 42, 42, '#0b0b0d')
      }}
    />
  )
}
