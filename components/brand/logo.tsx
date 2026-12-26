import { cn } from '@/lib/utils'

/**
 * The ogimg mark: a ring with a rounded square cut out of it. It is drawn in
 * the current text color, so it works on light and dark without an inverted
 * file. The outline matches public/logo.svg.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      aria-hidden="true"
      className={cn('size-6', className)}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M128 0a128 128 0 1 1 0 256a128 128 0 0 1 0-256Zm-16 74.5c-24 0-37.5 13.5-37.5 37.5v32c0 24 13.5 37.5 37.5 37.5h32c24 0 37.5-13.5 37.5-37.5v-32c0-24-13.5-37.5-37.5-37.5Z"
      />
    </svg>
  )
}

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

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark className="size-6.5" />
      <Wordmark />
    </span>
  )
}
