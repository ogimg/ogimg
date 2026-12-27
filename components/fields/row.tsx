'use client'

import type { ReactNode } from 'react'
import { Switch } from '@/components/ui/switch'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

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
