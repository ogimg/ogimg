import { isBlank } from '@/lib/editor/create'
import type { Design } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { DesignGlow } from './design-glow'
import { DesignPreview } from './design-preview'
import { DraftingSheet } from './drafting-sheet'

/** The shape of a link card, which most covers have as well. */
const cardRatio = 40 / 21

/**
 * A design from edge to edge of a link card. One of another shape is shown
 * whole instead, as tall or as wide as the card, on the light it throws itself.
 */
export function DesignCover({
  design,
  className,
}: {
  design: Design
  className?: string
}) {
  const ratio = design.width / design.height
  const fills = ratio / cardRatio > 0.9 && ratio / cardRatio < 1.1
  return (
    <span
      className={cn(
        // The hairline is on top, so a white cover has an edge too.
        'relative block aspect-40/21 overflow-hidden rounded-[20px] bg-panel after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(11_11_40/0.08)] dark:after:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]',
        className,
      )}
    >
      {isBlank(design) ? (
        <DraftingSheet />
      ) : fills ? (
        <DesignPreview
          design={design}
          width={640}
          label=""
          className="absolute inset-0 h-full object-cover"
        />
      ) : (
        <>
          <DesignGlow design={design} className="opacity-60 blur-[28px]" />
          <span
            className={cn(
              'absolute shadow-float',
              ratio > cardRatio
                ? '-translate-y-1/2 inset-x-0 top-1/2'
                : '-translate-x-1/2 inset-y-0 left-1/2',
            )}
            style={{ aspectRatio: ratio }}
          >
            <DesignPreview
              design={design}
              width={640}
              label=""
              className="h-full"
            />
          </span>
        </>
      )}
    </span>
  )
}
