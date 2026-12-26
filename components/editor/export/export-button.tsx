'use client'

import {
  Check,
  Copy,
  Download,
  LoaderCircle,
  SlidersHorizontal,
} from 'lucide-react'
import { type ComponentProps, type ReactNode, useEffect, useState } from 'react'
import { Segmented, SliderField } from '@/components/fields'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Tooltip } from '@/components/ui/tooltip'
import {
  type ExportFormat,
  exportDesign,
  formatBytes,
} from '@/lib/render/export'
import { cn } from '@/lib/utils'
import { useEditor } from '../context'
import type { Export } from './use-export'

const formats: Record<ExportFormat, { name: string; ending: string }> = {
  png: { name: 'PNG', ending: '.png' },
  jpeg: { name: 'JPEG', ending: '.jpg' },
  webp: { name: 'WebP', ending: '.webp' },
}

const Part = ({ className, ...props }: ComponentProps<'button'>) => (
  <button
    type="button"
    className={cn(
      'flex h-full items-center justify-center transition-colors duration-150 hover:bg-primary-foreground/14 dark:hover:bg-primary-foreground/8 focus-visible:z-10 disabled:opacity-60 data-[state=open]:bg-primary-foreground/18 [&_svg]:size-4 [&_svg]:shrink-0',
      className,
    )}
    {...props}
  />
)

const Line = () => (
  <span aria-hidden className="h-full w-px bg-primary-foreground/18" />
)

const icons = { ready: Download, busy: LoaderCircle, done: Check }

/** The arrow, then a spinner, then a check. Each one takes the last one's place. */
function StateIcon({ state }: { state: keyof typeof icons }) {
  const Icon = icons[state]
  return (
    <span
      key={state}
      className="fade-in-0 zoom-in-60 animate-in duration-200 ease-out"
    >
      <Icon
        className={cn(
          state === 'busy' && 'animate-spin',
          state === 'ready' &&
            'transition-transform duration-200 ease-out group-hover/save:translate-y-px',
        )}
      />
    </span>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex h-11 items-center justify-between border-hairline border-t px-1 text-[13px] first:border-t-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="rounded-full bg-tile px-2.5 py-1 text-xs tabular-nums">
        {children}
      </span>
    </div>
  )
}

/** The size of the real file, measured while the options are open. */
function useFileSize(open: boolean, options: Export['options']) {
  const design = useEditor((state) => state.design)
  const [size, setSize] = useState<number | null>(null)
  useEffect(() => {
    if (!open) return
    let current = true
    setSize(null)
    const timer = setTimeout(async () => {
      const blob = await exportDesign(design, options).catch(() => null)
      if (current && blob) setSize(blob.size)
    }, 160)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [open, design, options])
  return size
}

type ExportButtonProps = {
  output: Export
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * One press saves the file, and the button says which file that is. Copying
 * and the format sit beside it, so nothing has to be opened to export.
 */
export function ExportButton({
  output,
  open,
  onOpenChange,
}: ExportButtonProps) {
  const { options, change, busy, done, download, copy } = output
  const { format, scale, quality } = options
  const width = useEditor((state) => state.design.width)
  const height = useEditor((state) => state.design.height)
  const size = useFileSize(open, options)
  const { name, ending } = formats[format]

  return (
    <div className="lit flex h-10 items-center overflow-hidden rounded-full transition-shadow duration-220">
      <Tooltip label={`Save as ${name}`} keys="⌘ E" side="bottom">
        <Part
          aria-label={`Export ${name}`}
          disabled={busy}
          onClick={download}
          className="group/save gap-2 pr-3.5 pl-4 font-medium text-sm"
        >
          <StateIcon state={done ? 'done' : busy ? 'busy' : 'ready'} />
          <span className="max-sm:hidden">Export</span>
          <span className="flex items-center gap-1.5 font-normal text-xs tabular-nums opacity-70">
            {scale}×
            <span aria-hidden className="size-[3px] rounded-full bg-current" />
            {name}
          </span>
        </Part>
      </Tooltip>
      <Line />
      <Tooltip label="Copy as PNG" keys="⇧ ⌘ C" side="bottom">
        <Part
          aria-label="Copy as PNG"
          disabled={busy}
          onClick={copy}
          className="w-10.5 max-md:hidden"
        >
          <Copy />
        </Part>
      </Tooltip>
      <span className="contents max-md:hidden">
        <Line />
      </span>
      <Popover open={open} onOpenChange={onOpenChange}>
        <Tooltip label="Format and size" keys="⇧ ⌘ E" side="bottom">
          <PopoverTrigger asChild>
            <Part aria-label="Export options" className="w-11 pr-0.5">
              <SlidersHorizontal />
            </Part>
          </PopoverTrigger>
        </Tooltip>
        <PopoverContent align="end" className="grid w-[300px] gap-2 p-3">
          <Segmented
            label="Format"
            value={format}
            options={(Object.keys(formats) as ExportFormat[]).map((value) => ({
              value,
              label: formats[value].name,
            }))}
            onChange={(next) => change({ format: next })}
          />
          <Segmented
            label="Scale"
            value={String(scale)}
            options={['1', '2', '3'].map((value) => ({
              value,
              label: `${value}×`,
            }))}
            onChange={(next) => change({ scale: Number(next) })}
          />
          {format !== 'png' && (
            <SliderField
              label="Quality"
              value={quality}
              min={30}
              max={100}
              reset={90}
              unit="%"
              onChange={(next) => change({ quality: next })}
            />
          )}
          <div className="px-1">
            <Fact label="Resolution">
              {Math.round(width * scale)} × {Math.round(height * scale)}
            </Fact>
            <Fact label="File">
              <span aria-live="polite">
                {ending}, {size === null ? 'measuring' : formatBytes(size)}
              </span>
            </Fact>
          </div>
          <button
            type="button"
            onClick={copy}
            className="pressable flex h-11 items-center justify-center gap-2 rounded-[14px] bg-tile font-medium text-[13px] md:hidden"
          >
            <Copy className="size-4" /> Copy as PNG
          </button>
        </PopoverContent>
      </Popover>
    </div>
  )
}
