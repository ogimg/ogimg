import { cn } from '@/lib/utils'

const line = 'pointer-events-none absolute bg-foreground/[0.13]'

type GuidesProps = {
  /** Where the upright lines stand, in percent of the box they are in. */
  x?: number[]
  /** Where the level lines lie. */
  y?: number[]
  /** Longer level lines, for a drawing with a lot of room beside it. */
  wide?: boolean
}

/**
 * The lines a logo is drawn between. They measure the box they are in, run on
 * past it and fade out. Lines before the middle stay outside the drawing.
 */
export const Guides = ({ x = [], y = [], wide }: GuidesProps) => (
  <span aria-hidden className="contents">
    {x.map((at) => (
      <span
        key={at}
        className={cn(
          line,
          '-inset-y-16 mask-y-from-65% w-px',
          at < 50 && '-translate-x-full',
        )}
        style={{ left: `${at}%` }}
      />
    ))}
    {y.map((at) => (
      <span
        key={at}
        className={cn(
          line,
          'mask-x-from-65% h-px',
          wide ? '-inset-x-56' : '-inset-x-24',
          at < 50 && '-translate-y-full',
        )}
        style={{ top: `${at}%` }}
      />
    ))}
  </span>
)
