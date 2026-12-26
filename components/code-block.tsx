import { cn } from '@/lib/utils'

export function CodeBlock({
  code,
  className,
}: {
  code: string
  className?: string
}) {
  return (
    <pre
      // biome-ignore lint/a11y/noNoninteractiveTabindex: long code needs keyboard scrolling.
      tabIndex={0}
      className={cn(
        'scroll-area overflow-x-auto px-5 pb-5 font-mono',
        className,
      )}
    >
      {code}
    </pre>
  )
}
