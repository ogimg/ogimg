'use client'

import {
  ContextMenu as ContextMenuPrimitive,
  DropdownMenu as DropdownMenuPrimitive,
} from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { floating } from './popover'

const item =
  'flex h-9 cursor-default select-none items-center gap-2.5 rounded-xl px-2.5 text-[13px] outline-none data-disabled:pointer-events-none data-[highlighted]:bg-tile data-disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground'

const Shortcut = ({ keys }: { keys?: string }) =>
  keys ? <span className="ml-auto pl-6 text-faint text-xs">{keys}</span> : null

type ItemExtras = { keys?: string; danger?: boolean }

export const ContextMenu = ContextMenuPrimitive.Root
export const ContextMenuTrigger = ContextMenuPrimitive.Trigger

export function ContextMenuContent({
  className,
  ...props
}: ComponentProps<typeof ContextMenuPrimitive.Content>) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Content
        className={cn(
          floating,
          'min-w-52 origin-(--radix-context-menu-content-transform-origin) rounded-[18px] p-1.5',
          className,
        )}
        {...props}
      />
    </ContextMenuPrimitive.Portal>
  )
}

export function ContextMenuItem({
  className,
  keys,
  danger,
  asChild,
  children,
  ...props
}: ComponentProps<typeof ContextMenuPrimitive.Item> & ItemExtras) {
  return (
    <ContextMenuPrimitive.Item
      asChild={asChild}
      className={cn(
        item,
        danger && 'text-danger [&_svg]:text-danger',
        className,
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {children}
          <Shortcut keys={keys} />
        </>
      )}
    </ContextMenuPrimitive.Item>
  )
}

export const ContextMenuSeparator = () => (
  <ContextMenuPrimitive.Separator className="mx-2 my-1.5 h-px bg-hairline" />
)

export const DropdownMenu = DropdownMenuPrimitive.Root
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger

export function DropdownMenuContent({
  className,
  sideOffset = 8,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn(
          floating,
          'min-w-48 origin-(--radix-dropdown-menu-content-transform-origin) rounded-[18px] p-1.5',
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

export function DropdownMenuItem({
  className,
  keys,
  danger,
  asChild,
  children,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Item> & ItemExtras) {
  return (
    <DropdownMenuPrimitive.Item
      asChild={asChild}
      className={cn(
        item,
        danger && 'text-danger [&_svg]:text-danger',
        className,
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {children}
          <Shortcut keys={keys} />
        </>
      )}
    </DropdownMenuPrimitive.Item>
  )
}

export const DropdownMenuSeparator = () => (
  <DropdownMenuPrimitive.Separator className="mx-2 my-1.5 h-px bg-hairline" />
)
