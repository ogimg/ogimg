'use client'

import { Check, Copy } from 'lucide-react'
import { type ComponentProps, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'

type CopyButtonProps = ComponentProps<typeof Button> & {
  text: string
  label?: string
}

export function CopyButton({
  text,
  label = 'Copy',
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      playSound('success')
    } catch {
      toast.error(
        'The browser blocked the clipboard. Select the text and copy it.',
      )
    }
  }

  const icon =
    'col-start-1 row-start-1 transition-[opacity,scale,filter] duration-180 ease-out'
  return (
    <Button variant="tile" size="sm" onClick={copy} {...props}>
      <span className="grid" aria-hidden>
        <Copy className={cn(icon, copied && 'scale-75 opacity-0 blur-[2px]')} />
        <Check
          className={cn(icon, !copied && 'scale-75 opacity-0 blur-[2px]')}
        />
      </span>
      {copied ? 'Copied' : label}
    </Button>
  )
}
