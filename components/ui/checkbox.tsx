'use client'

import { Check, Minus } from 'lucide-react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Checkbox({
  className,
  checked,
  ...props
}: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      checked={checked}
      className={cn(
        'pressable grid size-6 shrink-0 place-items-center rounded-[8px] bg-panel text-white shadow-[inset_0_0_0_1.5px_var(--faint)] data-[state=checked]:bg-ink data-[state=indeterminate]:bg-ink data-[state=checked]:shadow-none data-[state=indeterminate]:shadow-none dark:text-[#0a0a0b]',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator>
        {checked === 'indeterminate' ? (
          <Minus className="size-4" strokeWidth={3} />
        ) : (
          <Check className="size-4" strokeWidth={3} />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
