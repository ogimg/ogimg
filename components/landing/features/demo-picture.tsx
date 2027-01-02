import type { ReactNode } from 'react'
import { DesignPreview } from '@/components/design-preview'
import type { Design } from '@/lib/editor/types'
import { cn } from '@/lib/utils'

/**
 * The picture at the top of a demo. Beside a taller neighbor it grows until
 * both end on the same line, so give its design a calm edge to crop.
 */
export const DemoPicture = ({
  design,
  label,
  className,
  keepLeft,
  children,
}: {
  design?: Design
  label: string
  className?: string
  /** Crops only the right side, for words that start at the left. */
  keepLeft?: boolean
  /** Lies on top of the picture. */
  children?: ReactNode
}) => (
  <div
    className={cn(
      'relative overflow-hidden rounded-[20px] bg-tile shadow-panel lg:aspect-auto lg:min-h-0 lg:flex-1',
      className,
    )}
  >
    {design && (
      <DesignPreview
        design={design}
        width={960}
        label={label}
        className={cn(
          'absolute inset-0 size-full object-cover',
          keepLeft && 'object-left',
        )}
      />
    )}
    {children}
  </div>
)
