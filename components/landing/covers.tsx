'use client'

import { Globe } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { gallery } from '@/lib/editor/templates/gallery'
import { CardFan } from './card-fan'

/** The order they are dealt in, so that neighbors never look alike. */
const order = [
  'fathom',
  'penumbra',
  'oneline',
  'molten',
  'quiet',
  'tracer',
  'fewer',
  'basso',
  'lights-out',
  'nightshift',
]

const covers = order.flatMap((id) =>
  gallery.filter((template) => template.id === id),
)

/** Ten made-up sites, each with a cover made of ogimg's own type and light. */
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
