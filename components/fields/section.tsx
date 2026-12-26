'use client'

import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { Switch } from '@/components/ui/switch'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

type SectionProps = {
  title: string
  action?: ReactNode
  children: ReactNode
  /** Starts closed. For settings most designs never touch. */
  folded?: boolean
}

export function Section({ title, action, children, folded }: SectionProps) {
  return (
    <details
      open={!folded}
      className="group border-hairline border-t py-1 first:border-t-0 [&::details-content]:h-auto"
    >
      <summary className="flex h-11 list-none items-center gap-1.5 font-medium text-[13px] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-3.5 text-faint transition-transform duration-150 ease-out group-[:not([open])]:-rotate-90" />
        {action && (
          // biome-ignore lint/a11y/noStaticElementInteractions: stops the row from folding when its action is used.
          // biome-ignore lint/a11y/useKeyWithClickEvents: the action inside handles its own keys.
          <span
            className="ml-auto flex items-center gap-1"
            onClick={(event) => event.preventDefault()}
          >
            {action}
          </span>
        )}
      </summary>
      <div className="grid gap-2 pb-3">{children}</div>
    </details>
  )
}

type SwitchFieldProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function SwitchField({ label, checked, onChange }: SwitchFieldProps) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Switch renders a labelable button.
    <label className="flex h-11 items-center justify-between rounded-[14px] bg-tile px-3.5 text-[13px]">
      {label}
      <Switch
        checked={checked}
        onCheckedChange={(next) => {
          onChange(next)
          playSound('toggle')
        }}
      />
    </label>
  )
}

export function Row({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('grid grid-cols-2 gap-2', className)}>{children}</div>
  )
}
