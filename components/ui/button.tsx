import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'pressable inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-medium outline-offset-2 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground hover:bg-primary/88 dark:hover:bg-primary/90',
        secondary:
          'bg-panel text-foreground shadow-panel hover:bg-tile dark:hover:bg-tile',
        tile: 'bg-tile text-foreground hover:bg-tile-strong',
        ghost:
          'text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground aria-pressed:bg-foreground/[0.08] aria-pressed:text-foreground data-[state=open]:bg-foreground/[0.06] data-[state=open]:text-foreground',
        danger: 'bg-tile text-danger hover:bg-danger/12',
      },
      size: {
        sm: 'h-8 rounded-[10px] px-3 text-[13px] [&_svg]:size-3.5',
        md: 'h-10 rounded-[13px] px-4 text-sm [&_svg]:size-4',
        lg: 'h-12 rounded-2xl px-5.5 text-[15px] [&_svg]:size-4.5',
        icon: 'size-10 rounded-[13px] [&_svg]:size-[18px]',
        'icon-sm': 'size-8 rounded-[10px] [&_svg]:size-4',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }

export function Button({
  className,
  variant,
  size,
  asChild = false,
  type = 'button',
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot.Root : 'button'
  return (
    <Component
      data-slot="button"
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
