import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { type ExportOptions, exportDefaults } from '@/lib/editor/export-options'
import type { Design } from '@/lib/editor/types'
import { downloadBlob, exportDesign, fileName } from '@/lib/render/export'
import { playSound } from '@/lib/sound'
import { useEditorStore } from '../context'

const storageKey = 'ogimg:export-options'

function readOptions(): ExportOptions {
  try {
    return {
      ...exportDefaults,
      ...JSON.parse(localStorage.getItem(storageKey) ?? '{}'),
    }
  } catch {
    return exportDefaults
  }
}

/** The chosen format, kept between visits, and what can be done with it. */
export function useExport() {
  const store = useEditorStore()
  const [options, setOptions] = useState(readOptions)
  const [busy, setBusy] = useState(false)
  /** True for a moment after a file is ready. */
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!done) return
    const timer = setTimeout(() => setDone(false), 1600)
    return () => clearTimeout(timer)
  }, [done])

  /** The last file made. Its size was measured, so saving it is instant. */
  const last = useRef<{
    design: Design
    options: ExportOptions
    file: Promise<Blob>
  }>(null)
  const make = useCallback((design: Design, wanted: ExportOptions) => {
    const known = last.current
    if (known?.design === design && known.options === wanted) return known.file
    const file = exportDesign(design, wanted)
    last.current = { design, options: wanted, file }
    file.catch(() => {
      if (last.current?.file === file) last.current = null
    })
    return file
  }, [])

  const change = useCallback((patch: Partial<ExportOptions>) => {
    setOptions((current) => {
      const next = { ...current, ...patch }
      try {
        localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        // The choice still holds for this visit.
      }
      return next
    })
  }, [])

  const run = useCallback(
    async (action: (design: Design) => Promise<string>) => {
      setBusy(true)
      try {
        toast.success(await action(store.getState().design))
        setDone(true)
        playSound('success')
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Export failed. Try again.',
        )
      } finally {
        setBusy(false)
      }
    },
    [store],
  )

  const download = useCallback(
    () =>
      run(async (design) => {
        const name = fileName(design, options.format)
        downloadBlob(await make(design, options), name)
        return `Saved ${name}`
      }),
    [run, make, options],
  )

  const copy = useCallback(
    () =>
      run(async (design) => {
        if (!('ClipboardItem' in window))
          throw new Error(
            'This browser cannot copy images. Export the file instead.',
          )
        // Safari needs the promise itself, created inside the click.
        const blob = exportDesign(design, { ...options, format: 'png' })
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ])
        return 'Copied as PNG'
      }),
    [run, options],
  )

  return { options, change, busy, done, make, download, copy }
}

export type Export = ReturnType<typeof useExport>
