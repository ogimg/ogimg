'use client'

import { Tooltip as TooltipPrimitive } from 'radix-ui'
import type { ReactElement, ReactNode } from 'react'

export const TooltipProvider = TooltipPrimitive.Provider

type TooltipProps = {
  label: ReactNode
  /** Shown beside the label, for example "⌘ Z". */
  keys?: string
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** Keeps it closed, for example while the label is already in view. */
  hidden?: boolean
  children: ReactElement
}

export function Tooltip({
  label,
  keys,
  side = 'top',
  hidden,
  children,
}: TooltipProps) {
  return (
    <TooltipPrimitive.Root open={hidden ? false : undefined}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={8}
          collisionPadding={8}
          className="data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-97 data-[state=delayed-open]:animate-in pointer-events-none z-50 flex origin-(--radix-tooltip-content-transform-origin) select-none items-center gap-2 rounded-[10px] bg-foreground px-2.5 py-1.5 font-medium text-background text-xs duration-125"
        >
          {label}
          {keys && <span className="font-normal opacity-55">{keys}</span>}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}
