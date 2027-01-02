'use client'

import {
  ChevronLeft,
  Globe,
  type LucideIcon,
  MousePointer2,
  Upload,
} from 'lucide-react'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useView } from '../context'
import { useCommands } from '../use-commands'
import { WebsiteForm } from './website-form'

function Choice({
  icon: Icon,
  label,
  primary,
  onSelect,
}: {
  icon: LucideIcon
  label: string
  primary?: boolean
  onSelect: () => void
}) {
  return (
    <Button
      variant={primary ? 'primary' : 'tile'}
      onClick={onSelect}
      className="h-12 rounded-full text-[15px] [&_svg]:size-[18px]"
    >
      <Icon /> {label}
    </Button>
  )
}

/**
 * The first thing on an empty canvas. Every way in ends with a finished
 * preview, so nobody has to begin with a white rectangle.
 */
export function StartCard({
  linking,
  onLinkingChange,
  onPickImage,
}: {
  linking: boolean
  onLinkingChange: (linking: boolean) => void
  onPickImage: () => void
}) {
  const commands = useCommands()
  const x = useView((state) => state.x)
  const y = useView((state) => state.y)

  // A site that is opened takes this card away, field and focus included.
  useEffect(() => () => onLinkingChange(false), [onLinkingChange])

  return (
    <div
      data-stage-ui
      // In the middle of the canvas, wherever that is right now.
      style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
      className="-translate-x-1/2 -translate-y-1/2 absolute grid w-[272px] cursor-default justify-items-center gap-3"
    >
      <div
        key={linking ? 'link' : 'choose'}
        className={cn(
          'fade-in-0 zoom-in-97 w-full animate-in rounded-[34px] bg-panel p-2.5 shadow-float duration-240 ease-out',
        )}
      >
        {linking ? (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
            <div className="flex items-center gap-1 pt-0.5 pr-3 pl-0.5">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Back"
                onClick={() => onLinkingChange(false)}
                className="rounded-full"
              >
                <ChevronLeft />
              </Button>
              <h2 className="font-medium text-[14px]">Start from a website</h2>
            </div>
            <WebsiteForm />
          </div>
        ) : (
          <div className="grid gap-2">
            <Choice
              primary
              icon={Upload}
              label="Image"
              onSelect={onPickImage}
            />
            <Choice
              icon={Globe}
              label="Website"
              onSelect={() => onLinkingChange(true)}
            />
            <Choice
              icon={MousePointer2}
              label="Demo"
              onSelect={commands.addSample}
            />
          </div>
        )}
      </div>
      <p className="rounded-full bg-panel/80 px-3 py-1 text-center text-muted-foreground text-xs">
        {linking
          ? 'The page, a part of it, or its OG image'
          : 'Or paste a link or an image'}
      </p>
    </div>
  )
}
