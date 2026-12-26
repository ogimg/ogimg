'use client'

import { Check, ChevronsUpDown } from 'lucide-react'
import { Select as SelectPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { floating } from './popover'

export const Select = SelectPrimitive.Root
export const SelectGroup = SelectPrimitive.Group
export const SelectValue = SelectPrimitive.Value

export function SelectTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      className={cn(
        'pressable flex h-11 w-full min-w-0 items-center justify-between gap-2 rounded-[14px] bg-tile px-3.5 text-[13px] hover:bg-tile-strong [&>span]:truncate',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronsUpDown className="size-3.5 shrink-0 text-faint" />
    </SelectPrimitive.Trigger>
  )
}

export function SelectContent({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        sideOffset={6}
        collisionPadding={12}
        className={cn(
          floating,
          'max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin) overflow-hidden rounded-[18px]',
          className,
        )}
        {...props}
      >
        <SelectPrimitive.Viewport className="scroll-area max-h-80 p-1.5">
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

export const SelectLabel = ({ children }: { children: string }) => (
  <SelectPrimitive.Label className="px-2.5 pt-2.5 pb-1 text-faint text-xs">
    {children}
  </SelectPrimitive.Label>
)

export function SelectItem({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      className={cn(
        'flex h-9 cursor-default select-none items-center justify-between gap-3 rounded-xl px-2.5 text-[13px] outline-none data-[highlighted]:bg-tile',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator>
        <Check className="size-3.5" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}
