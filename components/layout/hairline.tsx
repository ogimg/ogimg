import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** The small square that marks where two hairlines meet. */
function Node({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'absolute size-[7px] rounded-[2px] border border-faint/70 bg-background',
        className,
      )}
    />
  )
}

/** A horizontal rule across the page rails, with a node at each crossing. */
export function Hairline({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('relative h-px bg-hairline', className)}>
      <Node className="-top-[3px] -left-[4px]" />
      <Node className="-top-[3px] -right-[4px]" />
    </div>
  )
}

/** Two vertical rails that carry the page. Sections sit between them. */
export function Rails({
  rising,
  className,
  children,
}: {
  /** Lets the rails run up beside what comes before, and fade out there. */
  rising?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'relative mx-auto w-[calc(100%-32px)] max-w-[1160px] border-hairline border-x md:w-[calc(100%-64px)]',
        className,
      )}
    >
      {rising && (
        <span
          aria-hidden
          className="-inset-x-px mask-t-from-20% pointer-events-none absolute bottom-full h-[min(620px,60vw)] border-hairline border-x"
        />
      )}
      {children}
    </div>
  )
}

type PageSectionProps = ComponentProps<'section'> & {
  title?: ReactNode
  intro?: ReactNode
}

/** A section with a rule above it and consistent space around its heading. */
export function PageSection({
  title,
  intro,
  className,
  children,
  ...props
}: PageSectionProps) {
  return (
    <>
      <Hairline />
      <section className={cn('py-20 md:py-28', className)} {...props}>
        {title && (
          <header className="mx-auto mb-12 grid max-w-2xl justify-items-center gap-4 px-6 text-center md:mb-14">
            <h2 className="font-display font-medium text-[clamp(32px,4.6vw,52px)] leading-[1.02] tracking-[-0.045em]">
              {title}
            </h2>
            {intro && (
              <p className="max-w-lg text-[17px] text-muted-foreground leading-relaxed">
                {intro}
              </p>
            )}
          </header>
        )}
        {children}
      </section>
    </>
  )
}
