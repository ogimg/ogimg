'use client'

import { ChevronRight, type LucideIcon } from 'lucide-react'
import { Collapsible } from 'radix-ui'
import { type ReactNode, useState } from 'react'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

const storageKey = 'ogimg:cards'
let remembered: Record<string, boolean> | undefined

/** Which cards the person left open or closed, shared by every card. */
function choices() {
  if (remembered) return remembered
  try {
    remembered = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
  } catch {
    remembered = {}
  }
  return remembered as Record<string, boolean>
}

function remember(id: string, open: boolean) {
  choices()[id] = open
  try {
    localStorage.setItem(storageKey, JSON.stringify(remembered))
  } catch {
    // The choice still holds for this visit.
  }
}

type CardProps = {
  /** Names the card in storage, so it opens the way it was left. */
  id: string
  title: string
  icon?: LucideIcon
  /** What the card is set to, shown while it is closed. */
  summary?: ReactNode
  /** Buttons in the header, shown while it is open. */
  action?: ReactNode
  /** Starts closed. For settings most designs never touch. */
  folded?: boolean
  className?: string
  children: ReactNode
}

/** One group of settings on its own surface. It opens and closes in place. */
export function Card({
  id,
  title,
  icon: Icon,
  summary,
  action,
  folded = false,
  className,
  children,
}: CardProps) {
  const [open, setOpen] = useState(() => choices()[id] ?? !folded)
  return (
    <Collapsible.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        remember(id, next)
        playSound('toggle')
      }}
      className={cn('relative rounded-[24px] bg-panel shadow-panel', className)}
    >
      <Collapsible.Trigger className="group flex h-13 w-full items-center gap-2.5 rounded-[24px] pr-4 pl-4 text-left outline-offset-0 [&>svg]:shrink-0">
        {Icon && (
          <Icon className="size-[17px] text-muted-foreground transition-colors duration-150 group-hover:text-foreground" />
        )}
        <span className="shrink-0 font-medium text-sm">{title}</span>
        <span
          aria-hidden={open}
          className={cn(
            'ml-auto truncate text-[13px] text-muted-foreground transition-opacity duration-150',
            open && 'opacity-0',
          )}
        >
          {summary}
        </span>
        <ChevronRight className="size-4 text-faint transition-[rotate,color] duration-260 ease-spring group-hover:text-foreground group-data-[state=open]:rotate-90" />
      </Collapsible.Trigger>
      {open && action && (
        <div className="fade-in-0 absolute top-2.5 right-10 flex animate-in items-center gap-0.5 duration-200">
          {action}
        </div>
      )}
      <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-card-close data-[state=open]:animate-card-open">
        <div className="grid gap-2 px-3 pt-1 pb-3">{children}</div>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}
