'use client'

import { useState } from 'react'
import { LinkCard, type LinkPlace } from '@/components/social/link-card'
import { PlaceTabs } from '@/components/social/place-tabs'
import { own, ownCover } from './own'

/** ogimg's own link, shown the way each app unfurls it. */
export function Places() {
  const [place, setPlace] = useState<LinkPlace>('X')
  return (
    <div className="mx-auto grid max-w-[960px] gap-7 px-4 md:px-8">
      <PlaceTabs
        value={place}
        onChange={setPlace}
        className="mx-auto w-full max-w-[620px]"
      />
      <div className="@container grid min-h-[320px] items-start lg:min-h-[640px]">
        <LinkCard place={place} design={ownCover} width={1600} {...own} />
      </div>
    </div>
  )
}
