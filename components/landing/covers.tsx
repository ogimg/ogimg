'use client'

import { Globe } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { findTemplate } from '@/lib/editor/templates'
import { CardFan } from './card-fan'

/** The order they are dealt in, so that neighbors never look alike. */
const order = [
  'closer',
  'fathom',
  'forecast',
  'oneline',
  'ampersand',
  'molten',
  'boarding',
  'quiet',
  'solar',
  'pearl',
  'hundred',
  'tracer',
  'interview',
  'shoreline',
  'basso',
  'penumbra',
  'lights-out',
  'braces',
  'nightshift',
  'fewer',
]

const covers = order.flatMap((id) => findTemplate(id) ?? [])

/** Twenty made-up sites, each with a cover made of ogimg's own templates. */
export function Covers() {
  const router = useRouter()
  return (
    <CardFan
      label="Covers made in ogimg"
      cards={covers}
      onOpen={({ id }) => router.push(`/editor?template=${id}`)}
      badge={({ id }) => (
        <span className="flex h-12 items-center gap-2.5 rounded-full bg-panel pr-5 pl-4 text-[15px] shadow-float">
          <Globe aria-hidden className="size-[18px] text-ink" />
          <span key={id} className="focus-in">
            {id}.example
          </span>
        </span>
      )}
    />
  )
}
