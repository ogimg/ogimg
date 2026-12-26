'use client'

import { Copy, Download, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Segmented, SliderField } from '@/components/fields'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  downloadBlob,
  type ExportFormat,
  exportDesign,
  fileName,
  formatBytes,
} from '@/lib/render/export'
import { playSound } from '@/lib/sound'
import { useEditor } from '../context'

type ExportMenuProps = { open: boolean; onOpenChange: (open: boolean) => void }

export function ExportMenu({ open, onOpenChange }: ExportMenuProps) {
  const design = useEditor((state) => state.design)
  const [format, setFormat] = useState<ExportFormat>('png')
  const [scale, setScale] = useState('1')
  const [quality, setQuality] = useState(90)
  const [size, setSize] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)

  // The real file is the only honest way to show its size.
  useEffect(() => {
    if (!open) return
    let current = true
    setSize(null)
    const timer = setTimeout(async () => {
      const blob = await exportDesign(design, {
        format,
        scale: Number(scale),
        quality,
      }).catch(() => null)
      if (current && blob) setSize(blob.size)
    }, 160)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [open, design, format, scale, quality])

  async function run(action: () => Promise<string>) {
    setBusy(true)
    try {
      toast.success(await action())
      playSound('success')
      onOpenChange(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Export failed. Try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  const download = () =>
    run(async () => {
      const blob = await exportDesign(design, {
        format,
        scale: Number(scale),
        quality,
      })
      const name = fileName(design, format)
      downloadBlob(blob, name)
      return `Saved ${name}`
    })

  const copy = () =>
    run(async () => {
      if (!('ClipboardItem' in window))
        throw new Error(
          'This browser cannot copy images. Download the file instead.',
        )
      // Safari needs the promise itself, created inside the click.
      const blob = exportDesign(design, {
        format: 'png',
        scale: Number(scale),
        quality,
      })
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ])
      return 'Copied as PNG'
    })

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="primary" aria-label="Export">
          <Download /> <span className="max-sm:hidden">Export</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="grid w-[300px] gap-2 p-3">
        <div className="flex items-baseline justify-between px-1 pt-0.5 pb-1 text-[13px]">
          <span className="font-medium tabular-nums">
            {design.width * Number(scale)} × {design.height * Number(scale)}
          </span>
          <span
            className="text-muted-foreground tabular-nums"
            aria-live="polite"
          >
            {size === null ? 'Measuring' : formatBytes(size)}
          </span>
        </div>
        <Segmented
          label="Format"
          value={format}
          options={[
            { value: 'png', label: 'PNG' },
            { value: 'jpeg', label: 'JPEG' },
            { value: 'webp', label: 'WebP' },
          ]}
          onChange={setFormat}
        />
        <Segmented
          label="Scale"
          value={scale}
          options={[
            { value: '1', label: '1×' },
            { value: '2', label: '2×' },
            { value: '3', label: '3×' },
          ]}
          onChange={setScale}
        />
        {format !== 'png' && (
          <SliderField
            label="Quality"
            value={quality}
            min={30}
            max={100}
            reset={90}
            unit="%"
            onChange={setQuality}
          />
        )}
        <div className="mt-1 grid grid-cols-2 gap-2">
          <Button
            variant="tile"
            className="h-11 rounded-[14px]"
            onClick={copy}
            disabled={busy}
          >
            <Copy /> Copy
          </Button>
          <Button
            variant="primary"
            className="h-11 rounded-[14px]"
            onClick={download}
            disabled={busy}
          >
            {busy ? <LoaderCircle className="animate-spin" /> : <Download />}{' '}
            Download
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
