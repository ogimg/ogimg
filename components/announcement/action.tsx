import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** A link that looks like a button. The blue one is for the main thing to do. */
export const Action = ({
  main,
  className,
  ...props
}: ComponentProps<'a'> & { main?: boolean }) => (
  <a
    target="_blank"
    rel="noreferrer"
    className={cn(
      'pressable inline-flex h-12 select-none items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-5.5 font-medium text-[15px] [&_svg]:size-4.5',
      main ? 'lit' : 'soft',
      className,
    )}
    {...props}
  />
)
