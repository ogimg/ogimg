import { mark } from '@/lib/site/mark'
import { cn } from '@/lib/utils'

/**
 * The ogimg mark, in the current text color, so it works on light and dark
 * without a second file. The drawing is in lib/site/mark.ts.
 */
export const LogoMark = ({ className }: { className?: string }) => (
  <svg
    viewBox={`0 0 ${mark.grid} ${mark.grid}`}
    aria-hidden="true"
    className={cn('size-6 fill-current', className)}
  >
    <path d={mark.shape} />
    <path
      d={mark.light}
      className="opacity-0 transition-opacity duration-300 ease-out group-hover/logo:opacity-100"
    />
  </svg>
)

export const Wordmark = ({ className }: { className?: string }) => (
  <span
    className={cn(
      'block font-display font-semibold text-[21px] leading-none tracking-[-0.045em]',
      className,
    )}
  >
    ogimg
  </span>
)

/** Under the pointer the last pixels fill in, and the O is finished. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('group/logo flex items-center gap-2.5', className)}>
      <LogoMark />
      <Wordmark />
    </span>
  )
}
