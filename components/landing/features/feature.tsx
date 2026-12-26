import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** One cell of the feature grid: something live, then what it is for. */
export function Feature({
  title,
  text,
  className,
  children,
}: {
  title: string
  text: string
  className?: string
  children: ReactNode
}) {
  return (
    <article
      className={cn(
        'flex min-w-0 flex-col gap-7 bg-background p-5 md:p-8',
        className,
      )}
    >
      <div className="grid flex-1 content-center">{children}</div>
      <div>
        <h3 className="font-display font-medium text-[22px] tracking-[-0.035em]">
          {title}
        </h3>
        <p className="mt-1.5 max-w-[42ch] text-[15px] text-muted-foreground leading-relaxed">
          {text}
        </p>
      </div>
    </article>
  )
}
