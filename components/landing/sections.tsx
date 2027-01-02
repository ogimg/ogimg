'use client'

import dynamic from 'next/dynamic'
import { WhenNear } from '@/components/motion/when-near'

/** Parts of the page that draw designs. Each loads just before it is seen. */
const sections = {
  covers: dynamic(() => import('./covers').then((m) => m.Covers)),
  places: dynamic(() => import('./places').then((m) => m.Places)),
  templates: dynamic(() =>
    import('./template-gallery').then((m) => m.TemplateGallery),
  ),
}

type SectionId = keyof typeof sections

/** How tall each one is, so the page keeps its length while they load. */
const heights: Record<SectionId, string> = {
  covers: 'min-h-[306px] md:min-h-[376px] lg:min-h-[407px] xl:min-h-[456px]',
  places: 'min-h-[392px] md:min-h-[518px] lg:min-h-[712px]',
  templates:
    'min-h-[1525px] sm:min-h-[820px] lg:min-h-[584px] xl:min-h-[626px]',
}

export function Section({ id }: { id: SectionId }) {
  const Live = sections[id]
  return (
    <WhenNear className={heights[id]}>
      <Live />
    </WhenNear>
  )
}
