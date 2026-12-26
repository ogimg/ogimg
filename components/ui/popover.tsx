'use client'

import { Popover as PopoverPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverClose = PopoverPrimitive.Close
export const PopoverAnchor = PopoverPrimitive.Anchor

/** Shared by every floating surface, so they all open the same way. */
export const floating =
  'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-97 data-[state=closed]:zoom-out-98 data-[state=open]:duration-180 data-[state=closed]:duration-120 z-50 rounded-[22px] bg-panel text-foreground shadow-float outline-none ease-out'

export function PopoverContent({
  className,
  sideOffset = 10,
  ...props
}: ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover"
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn(
          floating,
          'origin-(--radix-popover-content-transform-origin) p-2.5',
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}
