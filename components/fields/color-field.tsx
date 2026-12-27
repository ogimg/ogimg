'use client'

import { Ban, Pipette } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { HexColorPicker } from 'react-colorful'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { isHex, swatches } from '@/lib/editor/color'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

type EyeDropperWindow = Window & {
  EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> }
}

const checker =
  'bg-[conic-gradient(var(--tile-strong)_25%,var(--panel)_0_50%,var(--tile-strong)_0_75%,var(--panel)_0)] bg-[length:10px_10px]'

export function Swatch({
  color,
  className,
}: {
  color: string
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'block size-6 rounded-lg shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)]',
        !color && checker,
        className,
      )}
      style={{ backgroundColor: color || undefined }}
    />
  )
}

type ColorPickerProps = {
  value: string
  onChange: (color: string) => void
  /** Offers "no color", stored as an empty string. */
  clearable?: boolean
}

export function ColorPicker({ value, onChange, clearable }: ColorPickerProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const canPick = typeof window !== 'undefined' && 'EyeDropper' in window

  async function pick() {
    const { EyeDropper } = window as EyeDropperWindow
    if (!EyeDropper) return
    try {
      onChange((await new EyeDropper().open()).sRGBHex)
    } catch {
      // Pressing Escape cancels the picker.
    }
  }

  return (
    <div className="grid w-56 gap-2.5">
      <HexColorPicker
        color={value || '#ffffff'}
        onChange={onChange}
        className="!w-full !h-40 [&_.react-colorful\_\_hue]:!mt-2.5 [&_.react-colorful\_\_hue]:!h-3.5 [&_.react-colorful\_\_hue]:!rounded-full [&_.react-colorful\_\_saturation]:!rounded-[14px] [&_.react-colorful\_\_saturation]:!border-0 [&_.react-colorful\_\_pointer]:!size-5"
      />
      <div className="flex gap-1.5">
        <input
          aria-label="Hex color"
          value={draft ?? value}
          placeholder="None"
          spellCheck={false}
          onChange={(event) => {
            const next = event.target.value
            setDraft(next)
            const hex = next.startsWith('#') ? next : `#${next}`
            if (isHex(hex)) onChange(hex.toLowerCase())
          }}
          onBlur={() => setDraft(null)}
          onKeyDown={(event) => event.stopPropagation()}
          className="h-9 min-w-0 flex-1 rounded-xl bg-tile px-3 font-mono text-xs outline-offset-0"
        />
        {canPick && (
          <button
            type="button"
            aria-label="Pick a color from the screen"
            title="Pick from screen"
            onClick={pick}
            className="pressable grid size-9 place-items-center rounded-xl bg-tile hover:bg-tile-strong"
          >
            <Pipette className="size-4" />
          </button>
        )}
        {clearable && (
          <button
            type="button"
            aria-label="No color"
            title="No color"
            aria-pressed={!value}
            onClick={() => onChange('')}
            className="pressable grid size-9 place-items-center rounded-xl bg-tile hover:bg-tile-strong aria-pressed:text-ink"
          >
            <Ban className="size-4" />
          </button>
        )}
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {swatches.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={color}
            aria-pressed={value === color}
            onClick={() => {
              onChange(color)
              playSound('select')
            }}
            className="pressable rounded-lg outline-offset-1 aria-pressed:outline-2 aria-pressed:outline-ink"
          >
            <Swatch color={color} className="aspect-square size-auto" />
          </button>
        ))}
      </div>
    </div>
  )
}

type ColorFieldProps = ColorPickerProps & {
  label: ReactNode
  className?: string
}

export function ColorField({ label, className, ...picker }: ColorFieldProps) {
  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          'pressable flex h-11 w-full min-w-0 items-center justify-between gap-2 rounded-[14px] bg-tile pr-2.5 pl-3.5 text-[13px] hover:bg-tile-strong',
          className,
        )}
      >
        <span className="truncate">{label}</span>
        <Swatch color={picker.value} className="shrink-0" />
      </PopoverTrigger>
      <PopoverContent side="left" align="start">
        <ColorPicker {...picker} />
      </PopoverContent>
    </Popover>
  )
}
