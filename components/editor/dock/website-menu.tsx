'use client'

import { Globe } from 'lucide-react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Tooltip } from '@/components/ui/tooltip'
import { WebsiteForm } from '../start/website-form'
import { DockButton } from './button'

export function WebsiteMenu({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Tooltip label="Website" keys="W">
        <PopoverTrigger asChild>
          <DockButton
            named
            label="Website"
            aria-label="Add website"
            icon={Globe}
          />
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent
        side="top"
        sideOffset={14}
        className="w-[280px] rounded-[32px]"
        // Focus stays on the canvas, so its shortcuts keep working.
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <WebsiteForm onDone={() => onOpenChange(false)} />
      </PopoverContent>
    </Popover>
  )
}
