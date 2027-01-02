import type { Design } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { DesignPreview } from './design-preview'

/**
 * The light a cover throws on what is behind it: the cover itself, large, soft
 * and pale. So whatever is made, its surroundings suit it. It fills its parent.
 */
export const DesignGlow = ({
  design,
  className,
}: {
  design: Design
  /** How soft and how strong it is. Larger surfaces need more blur. */
  className?: string
}) => (
  <span
    aria-hidden
    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
  >
    <span
      className={cn(
        'absolute -inset-[22%] opacity-45 blur-[88px] saturate-150 dark:opacity-40',
        className,
      )}
    >
      {/* A few pixels are enough for something this soft. */}
      <DesignPreview
        fixed
        design={design}
        width={120}
        className="h-full bg-transparent object-cover"
      />
    </span>
  </span>
)
