'use client'

import { Smile } from 'lucide-react'
import { useState } from 'react'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { IconPicker } from '../icon-picker'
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
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <DockButton named menu label="Stickers" icon={Smile} />
      </PopoverTrigger>
      <PopoverContent side="top" sideOffset={14} className="w-[300px]">
        <IconPicker
          className="h-[min(440px,56vh)]"
          onPick={(look, name) => {
            commands.addMark(look, name)
            setOpen(false)
          }}
        >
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
        </IconPicker>
      </PopoverContent>
    </Popover>
  )
}
