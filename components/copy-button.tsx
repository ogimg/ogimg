'use client'

import { Copy } from 'lucide-react'
import { type ComponentProps, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'

type CopyButtonProps = ComponentProps<typeof Button> & {
  text: string
  label?: string
}

const line =
  'col-start-1 row-start-1 flex items-center gap-2 transition-[opacity,translate] duration-320 ease-out motion-reduce:transition-none'

/**
 * Copies a text and says so in place: one line rolls over to the other, and the
 * check draws itself. Both are always there and centered, so the button never
 * changes its width. While it says so it has `data-copied`, for what is around.
 */
export function CopyButton({
  text,
  label = 'Copy',
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1800)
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

  return (
    <Button
      variant="tile"
      size="sm"
      onClick={copy}
      data-copied={copied || undefined}
      {...props}
    >
      <span className="grid justify-items-center overflow-hidden">
        <span
          aria-hidden={copied}
          className={cn(line, copied && '-translate-y-full opacity-0')}
        >
          <Copy aria-hidden /> {label}
        </span>
        <span
          aria-hidden={!copied}
          className={cn(line, !copied && 'translate-y-full opacity-0')}
        >
          {/* biome-ignore lint/a11y/noSvgWithoutTitle: it is hidden, and the word beside it says the same. */}
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="m4.5 12.5 5 5 10-11"
              pathLength={1}
              strokeWidth={2.75}
              strokeDasharray="1 1"
              className={cn(
                'transition-[stroke-dashoffset] ease-out motion-reduce:transition-none',
                copied
                  ? 'delay-140 duration-360 [stroke-dashoffset:0]'
                  : 'duration-0 [stroke-dashoffset:1]',
              )}
            />
          </svg>
          Copied
        </span>
      </span>
    </Button>
  )
}
