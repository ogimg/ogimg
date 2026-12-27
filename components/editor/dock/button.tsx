import { ChevronDown, type LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type DockButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  label: string
  icon?: LucideIcon
  active?: boolean
  /** Shows the label beside the icon wherever the dock has room for it. */
  named?: boolean
  /** Marks a button that opens a menu. */
  menu?: boolean
  children?: ComponentProps<'button'>['children']
}

export function DockButton({
  label,
  icon: Icon,
  active,
  named,
  menu,
  className,
  children,
  ...props
}: DockButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      className={cn(
        named && '@max-[910px]/stage:px-1.5',
        'pressable flex h-10 min-w-10 shrink-0 @max-[910px]/stage:gap-1.5 @max-[550px]/stage:min-w-9 @max-[550px]/stage:px-1.5 items-center justify-center gap-2 rounded-[14px] px-2.5 font-medium text-[13px] text-muted-foreground hover:bg-tile hover:text-foreground data-[state=open]:bg-tile data-[state=open]:text-foreground [&>svg]:size-[18px] [&>svg]:shrink-0',
        active &&
          'bg-ink text-white hover:bg-ink hover:text-white data-[state=open]:bg-ink data-[state=open]:text-white dark:text-[#0a0a0b] dark:data-[state=open]:text-[#0a0a0b] dark:hover:text-[#0a0a0b]',
        className,
      )}
      {...props}
    >
      {Icon && <Icon />}
      {children}
      {named && <span className="@max-[760px]/stage:hidden">{label}</span>}
      {menu && (
        <ChevronDown className="@max-[910px]/stage:@min-[760px]/stage:hidden -ml-0.5 !size-3 @max-[550px]/stage:hidden opacity-60" />
      )}
    </button>
  )
}
