'use client'

import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useInk } from '@/components/theme/ink'
import { pageInks } from '@/components/theme/page-inks'
import { playSound } from '@/lib/sound'

/** The page inks. Pressing one copies it and reprints this page with it. */
export function InkSwatches() {
  const { setInk } = useInk()
  const [copied, setCopied] = useState('')
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(''), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {pageInks.map((ink) => (
        <li key={ink.name}>
          <button
            type="button"
            onClick={async () => {
              setInk(ink)
              playSound('select')
              try {
                await navigator.clipboard.writeText(ink.light)
                setCopied(ink.name)
              } catch {
                toast.error('The browser blocked the clipboard.')
              }
            }}
            className="pressable group block w-full overflow-hidden rounded-[20px] bg-panel text-left shadow-panel"
          >
            <span className="flex h-24">
              <span className="flex-[2]" style={{ background: ink.light }} />
              <span className="flex-1" style={{ background: ink.dark }} />
            </span>
            <span className="flex items-center justify-between px-3.5 py-3">
              <span>
                <span className="block font-medium text-sm">{ink.name}</span>
                <span className="font-mono text-[12px] text-muted-foreground">
                  {copied === ink.name ? 'Copied' : ink.light}
                </span>
              </span>
              {copied === ink.name ? (
                <Check aria-hidden className="size-4" />
              ) : (
                <Copy
                  aria-hidden
                  className="size-4 text-faint opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                />
              )}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
