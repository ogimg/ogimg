import { useMemo } from 'react'
import { highlight, type TokenKind } from '@/lib/highlight'
import { cn } from '@/lib/utils'

const colors: Record<TokenKind, string | undefined> = {
  plain: 'text-muted-foreground',
  keyword: 'text-code-keyword',
  name: 'text-foreground',
  string: 'text-code-string',
  number: 'text-code-number',
}

export function CodeBlock({
  code,
  numbered,
  wrap,
  className,
}: {
  code: string
  /** Shows line numbers, which are left out of a selection. */
  numbered?: boolean
  /** Breaks long lines instead of scrolling them. */
  wrap?: boolean
  className?: string
}) {
  const lines = useMemo(() => highlight(code), [code])
  return (
    <pre
      // biome-ignore lint/a11y/noNoninteractiveTabindex: long code needs keyboard scrolling.
      tabIndex={0}
      className={cn(
        'scroll-area overflow-x-auto px-5 pb-5 font-mono',
        className,
      )}
    >
      <code
        className={cn(
          'grid min-w-full',
          wrap ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : 'w-max',
        )}
      >
        {lines.map((tokens, line) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a line is its position.
          <span key={line} className="flex min-h-[1lh]">
            {numbered && (
              <span
                aria-hidden
                className="w-9 shrink-0 select-none pr-4 text-right text-faint/70 tabular-nums"
              >
                {line + 1}
              </span>
            )}
            <span>
              {tokens.map(({ kind, text }, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: tokens never reorder.
                <span key={index} className={colors[kind]}>
                  {text}
                </span>
              ))}
            </span>
          </span>
        ))}
      </code>
    </pre>
  )
}
