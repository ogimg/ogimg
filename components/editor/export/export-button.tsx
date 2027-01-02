'use client'

import {
  Check,
  ChevronDown,
  Copy,
  Download,
  LoaderCircle,
  TriangleAlert,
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
  type ExportSize,
  exportDefaults,
  exportSizes,
  linkLimit,
  scaleOf,
} from '@/lib/editor/export-options'
import { formatBytes } from '@/lib/render/export'
import { cn } from '@/lib/utils'
import { useEditor } from '../context'
import type { Export } from './use-export'

const formats: Record<ExportFormat, { name: string; ending: string }> = {
  png: { name: 'PNG', ending: '.png' },
  jpeg: { name: 'JPEG', ending: '.jpg' },
  webp: { name: 'WebP', ending: '.webp' },
}

/**
 * One press within the button. Only the part under the pointer lights up, on a
 * shape that follows the outline of the whole.
 */
const Part = ({
  className,
  glow,
  children,
  ...props
}: ComponentProps<'button'> & { glow: string }) => (
  <button
    type="button"
    className={cn(
      'group/part relative flex h-full items-center justify-center outline-offset-[-4px] disabled:cursor-default [&_svg]:size-4 [&_svg]:shrink-0',
      className,
    )}
    {...props}
  >
    <span
      aria-hidden
      className={cn(
        'absolute inset-[4px] scale-[0.96] bg-white/0 transition-[background-color,scale] duration-200 ease-out group-hover/part:scale-100 group-hover/part:bg-white/16 group-active/part:scale-[0.97] group-active/part:bg-white/22 group-aria-expanded/part:scale-100 group-aria-expanded/part:bg-white/22',
        glow,
      )}
    />
    <span className="relative flex items-center gap-2">{children}</span>
  </button>
)

const Line = () => <span aria-hidden className="h-4 w-px bg-white/25" />

const icons = { ready: Download, busy: LoaderCircle, done: Check }

/** The arrow, then a spinner, then a check. Each one takes the last one's place. */
function StateIcon({ state }: { state: keyof typeof icons }) {
  const Icon = icons[state]
  return (
    <span
      key={state}
      className="fade-in-0 zoom-in-60 animate-in duration-200 ease-out"
    >
      <Icon className={cn(state === 'busy' && 'animate-spin')} />
    </span>
  )
}

/** One fact about the file, or a placeholder while it is being worked out. */
function Fact({
  label,
  children,
}: {
  label: string
  children: ReactNode | null
}) {
  return (
    <div className="flex h-12 items-center justify-between border-hairline border-t text-[14px] first:border-t-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          'relative flex h-7 items-center overflow-hidden rounded-full bg-tile px-3 text-[13px] tabular-nums',
          children === null && 'skeleton w-[74px]',
        )}
      >
        {children === null ? (
          <span className="sr-only">Measuring</span>
        ) : (
          <span className="fade-in-0 animate-in duration-200">{children}</span>
        )}
      </dd>
    </div>
  )
}

/** The size of the real file, measured while the options are open. */
function useFileSize(open: boolean, { make, options }: Export) {
  const design = useEditor((state) => state.design)
  const [size, setSize] = useState<number | null>(null)
  useEffect(() => {
    if (!open) return
    let current = true
    setSize(null)
    const timer = setTimeout(async () => {
      const blob = await make(design, options).catch(() => null)
      if (current && blob) setSize(blob.size)
    }, 260)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [open, design, options, make])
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
  const { format, size, quality } = options
  const width = useEditor((state) => state.design.width)
  const height = useEditor((state) => state.design.height)
  const bytes = useFileSize(open, output)
  const { name, ending } = formats[format]
  const scale = scaleOf({ width, height }, size)

  return (
    <div
      data-still
      className="lit flex h-10 items-center rounded-full text-shadow-[0_1px_1px_rgb(0_0_40/0.18)]"
    >
      <Tooltip label={`Save as ${name}`} keys="⌘ E" side="bottom" hidden={open}>
        <Part
          aria-label={`Export ${exportSizes[size].name} ${name}`}
          disabled={busy}
          onClick={download}
          glow="rounded-r-[9px] rounded-l-[16px]"
          className="pr-3 pl-4 font-medium text-[14px] tracking-[-0.01em]"
        >
          <StateIcon state={done ? 'done' : busy ? 'busy' : 'ready'} />
          <span className="max-sm:hidden">Export</span>
          <span className="ml-0.5 flex h-5 items-center gap-1 rounded-full bg-black/16 px-2 text-[11px] tabular-nums tracking-normal">
            <span>{exportSizes[size].name}</span>
            <span className="opacity-75">{name}</span>
          </span>
        </Part>
      </Tooltip>
      <span className="contents max-md:hidden">
        <Line />
      </span>
      <Tooltip label="Copy as PNG" keys="⇧ ⌘ C" side="bottom" hidden={open}>
        <Part
          aria-label="Copy as PNG"
          disabled={busy}
          onClick={copy}
          glow="rounded-[9px]"
          className="w-10 max-md:hidden"
        >
          <Copy />
        </Part>
      </Tooltip>
      <Line />
      <Popover open={open} onOpenChange={onOpenChange}>
        <Tooltip
          label="Format and size"
          keys="⇧ ⌘ E"
          side="bottom"
          hidden={open}
        >
          <PopoverTrigger asChild>
            <Part
              aria-label="Export options"
              glow="rounded-r-[16px] rounded-l-[9px]"
              className="w-10.5 pr-0.5"
            >
              <ChevronDown className="transition-[rotate] duration-260 ease-spring group-aria-expanded/part:rotate-180" />
            </Part>
          </PopoverTrigger>
        </Tooltip>
        <PopoverContent
          align="end"
          className="w-[316px] rounded-[30px] p-2.5 dark:bg-[#19191c]"
        >
          <div className="grid gap-2">
            <Segmented
              round
              label="Format"
              value={format}
              options={(Object.keys(formats) as ExportFormat[]).map(
                (value) => ({ value, label: formats[value].name }),
              )}
              onChange={(next) => change({ format: next })}
            />
            <Segmented
              round
              label="Size"
              value={size}
              options={(Object.keys(exportSizes) as ExportSize[]).map(
                (value) => ({ value, label: exportSizes[value].name }),
              )}
              onChange={(next) => change({ size: next })}
            />
            {format !== 'png' && (
              <SliderField
                label="Quality"
                value={quality}
                min={30}
                max={100}
                reset={exportDefaults.quality}
                unit="%"
                onChange={(next) => change({ quality: next })}
                className="rounded-full"
              />
            )}
          </div>
          <dl className="px-2.5 pt-1.5">
            <Fact label="Resolution">
              {Math.round(width * scale)} × {Math.round(height * scale)}
            </Fact>
            <Fact label="Format">{ending}</Fact>
            <Fact label="File size">
              {bytes === null ? null : formatBytes(bytes)}
            </Fact>
          </dl>
          {bytes !== null && bytes > linkLimit && (
            <p className="fade-in-0 mt-1 flex animate-in gap-2 rounded-[20px] bg-tile p-3 text-[13px] text-muted-foreground leading-snug duration-200">
              <TriangleAlert className="mt-px size-4 shrink-0 text-[#d98a00]" />
              X does not show link images over 5 MB. For a link, use HD or JPEG.
            </p>
          )}
          <button
            type="button"
            onClick={copy}
            className="pressable mt-1.5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-tile font-medium text-[13px] md:hidden"
          >
            <Copy className="size-4" /> Copy as PNG
          </button>
        </PopoverContent>
      </Popover>
    </div>
  )
}
