'use client'

import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useMemo } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Button } from '@/components/ui/button'
import { createDesign, sceneBackdrop } from '@/lib/editor/create'
import { useInk } from './ink'

/** A last invitation, over a printed horizon that fades into the page. */
export function Closing() {
  const { tone } = useInk()
  const horizon = useMemo(
    () =>
      createDesign({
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
    <div className="relative overflow-hidden">
      <div className="relative z-10 grid justify-items-center gap-7 px-6 pt-24 pb-[clamp(330px,38vw,390px)] text-center md:pt-32">
        <h2 className="max-w-2xl font-display font-medium text-[clamp(38px,6vw,68px)] leading-[0.98] tracking-[-0.05em]">
          Give your next link a proper cover
        </h2>
        <Button variant="primary" size="lg" asChild className="group">
          <Link href="/editor">
            Open the editor
            <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
      <div className="absolute inset-x-0 bottom-0">
        <DesignPreview
          design={horizon}
          width={1600}
          label=""
          className="!bg-transparent min-w-[760px] [image-rendering:pixelated]"
        />
      </div>
    </div>
  )
}
