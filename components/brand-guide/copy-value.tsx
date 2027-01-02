'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

/** A short value, like a color, that copies itself when it is pressed. */
export function CopyValue({
  value,
  className,
}: {
  value: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      playSound('success')
    } catch {
      toast.error('The browser blocked the clipboard.')
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${value}`}
      className={cn(
        'pressable rounded-md text-left font-mono text-[12px] text-muted-foreground hover:text-foreground',
        className,
      )}
    >
      {copied ? 'Copied' : value}
    </button>
  )
}
