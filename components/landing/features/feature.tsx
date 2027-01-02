import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type FeatureProps = {
  title: string
  text: string
  /** Puts the words first and in the middle, for a cell of full width. */
  centered?: boolean
  className?: string
  children: ReactNode
}

/** One cell of the feature grid: something live, then what it is for. */
export function Feature({
  title,
  text,
  centered,
  className,
  children,
}: FeatureProps) {
  return (
    <article
      className={cn(
        'flex min-w-0 gap-7 bg-background p-5 md:p-8',
        centered
          ? 'flex-col-reverse gap-12 md:py-20 [&>div:last-child]:mx-auto [&>div:last-child]:text-center'
          : // Picture and words share their rows with the neighbors, so titles
            // line up whatever the texts are.
            'flex-col lg:row-span-2 lg:grid lg:grid-rows-subgrid lg:gap-7',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      <div>
        <h3
          className={cn(
            'font-display font-medium tracking-[-0.035em]',
            centered ? 'text-[32px] leading-tight' : 'text-[22px]',
          )}
        >
          {title}
        </h3>
        <p
          className={cn(
            'mt-1.5 max-w-[46ch] text-[15px] text-muted-foreground leading-relaxed',
            centered && 'text-balance',
          )}
        >
          {text}
        </p>
      </div>
    </article>
  )
}
