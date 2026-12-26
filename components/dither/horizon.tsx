'use client'

import { useMemo } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { useInk } from '@/components/theme/ink'
import { createDesign, sceneBackdrop } from '@/lib/editor/create'
import { cn } from '@/lib/utils'

/** A printed ridge along the bottom of its parent, thinning out upward. */
export function Horizon({ className }: { className?: string }) {
  const { tone } = useInk()
  const design = useMemo(
    () =>
      createDesign({
        id: 'horizon',
        name: 'Horizon',
        width: 1600,
        height: 640,
        backdrop: sceneBackdrop('ridge', tone, '', {
          seed: 3,
          density: 52,
          zoom: 120,
          clear: 'top',
          effect: { cell: 4 },
        }),
      }),
    [tone],
  )
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-0',
        className,
      )}
    >
      <DesignPreview
        design={design}
        fixed
        width={1600}
        label=""
        className="!bg-transparent min-w-[760px] [image-rendering:pixelated]"
      />
    </div>
  )
}
