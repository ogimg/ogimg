import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type TileProps = {
  /** The line underneath: what it is, and what to do with it. */
  footer: ReactNode
  className?: string
  children: ReactNode
}

/** A picture with a line of words or buttons underneath. */
export const Tile = ({ footer, className, children }: TileProps) => (
  <div className="flex flex-col overflow-hidden rounded-[22px] bg-panel shadow-panel">
    <div
      className={cn(
        'relative grid h-60 place-items-center overflow-hidden bg-panel text-foreground',
        className,
      )}
    >
      {children}
    </div>
    <div className="flex min-h-14 flex-1 items-center gap-1 border-hairline border-t py-2 pr-2 pl-5 text-[14px] text-muted-foreground leading-snug">
      {footer}
    </div>
  </div>
)
