'use client'

import { Check, Volume2, VolumeX } from 'lucide-react'
import {
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { SliderField } from '@/components/fields'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Tooltip } from '@/components/ui/tooltip'
import {
  getSound,
  playSound,
  type SoundChoice,
  type SoundPack,
  setSound,
  silent,
  soundPackIds,
  soundPacks,
  subscribeSound,
} from '@/lib/sound'
import { cn } from '@/lib/utils'

/** The outline of each pack, as the heights of a few bars. */
const shapes: Record<SoundPack, number[]> = {
  soft: [30, 62, 88, 62, 30],
  keys: [100, 26, 62, 18, 12],
  wood: [92, 58, 74, 40, 22],
  glass: [84, 72, 58, 46, 36],
  bubble: [24, 46, 100, 46, 70],
  pixel: [50, 50, 100, 100, 50],
}

/** A pack as a small level meter. It jumps when the pack is heard. */
const Meter = ({ pack, playing }: { pack: SoundPack; playing: boolean }) => (
  <span aria-hidden className="flex h-5 items-center gap-[3px]">
    {shapes[pack].map((height, index) => (
      <span
        // biome-ignore lint/suspicious/noArrayIndexKey: the bars never move.
        key={index}
        className={cn(
          'w-[3px] rounded-full bg-current',
          pack === 'pixel' && 'rounded-none',
          playing &&
            'animate-[meter_420ms_var(--ease-out)] motion-reduce:animate-none',
        )}
        style={{ height: `${height}%`, animationDelay: `${index * 34}ms` }}
      />
    ))}
  </span>
)

const useSound = (): SoundChoice =>
  useSyncExternalStore(subscribeSound, getSound, () => silent)

/** Plays a few sounds of the pack, the way they follow each other in use. */
function audition() {
  playSound('select')
  const timer = setTimeout(() => playSound('success'), 240)
  return () => clearTimeout(timer)
}

/** Which sounds the interface makes. It starts silent, and choosing one plays it. */
export function SoundMenu() {
  const { pack, volume } = useSound()
  const [heard, setHeard] = useState<{ pack: SoundPack; count: number }>()
  const stop = useRef<() => void>(undefined)
  const options: SoundChoice['pack'][] = ['off', ...soundPackIds]
  useEffect(() => () => stop.current?.(), [])

  function choose(next: SoundChoice['pack']) {
    stop.current?.()
    setSound({ pack: next })
    if (next === 'off') return
    setHeard((last) => ({ pack: next, count: (last?.count ?? 0) + 1 }))
    stop.current = audition()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    const at = (options.indexOf(pack) + step + options.length) % options.length
    choose(options[at])
    event.currentTarget
      .querySelectorAll<HTMLButtonElement>('[role="radio"]')
      [at]?.focus()
  }

  return (
    <Popover>
      <Tooltip label="Sounds" side="bottom">
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Sounds">
            {pack === 'off' ? <VolumeX /> : <Volume2 />}
          </Button>
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent className="grid w-[248px] gap-1.5">
        <div
          role="radiogroup"
          aria-label="Interface sounds"
          onKeyDown={onKeyDown}
          className="grid gap-0.5"
        >
          {options.map((id) => {
            const selected = id === pack
            const { label, note } =
              id === 'off'
                ? { label: 'Off', note: 'No sound at all' }
                : soundPacks[id]
            return (
              // biome-ignore lint/a11y/useSemanticElements: a row with a meter and a note needs a button-shaped radio.
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(id)}
                className={cn(
                  'pressable flex h-12 items-center gap-3 rounded-[14px] px-2.5 text-left hover:bg-tile',
                  selected && 'bg-tile',
                )}
              >
                <span
                  className={cn(
                    'grid size-8 place-items-center rounded-[10px] bg-tile text-muted-foreground transition-colors duration-150',
                    selected &&
                      'bg-panel text-ink shadow-panel dark:bg-tile-strong',
                  )}
                >
                  {id === 'off' ? (
                    <VolumeX className="size-4" />
                  ) : (
                    <Meter
                      key={heard?.pack === id ? heard?.count : 0}
                      pack={id}
                      playing={heard?.pack === id}
                    />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-[13px] leading-tight">
                    {label}
                  </span>
                  <span className="block truncate text-muted-foreground text-xs">
                    {note}
                  </span>
                </span>
                {selected && <Check className="size-4 text-ink" />}
              </button>
            )
          })}
        </div>
        {pack !== 'off' && (
          <SliderField
            label="Volume"
            value={volume}
            min={0}
            max={100}
            reset={silent.volume}
            unit="%"
            onChange={(next) => setSound({ volume: next })}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}
