'use client'

import { useMemo, useState } from 'react'
import { Segmented } from '@/components/fields'
import {
  LinkCard,
  type LinkPlace,
  linkPlaces,
} from '@/components/social/link-card'
import { findTemplate, templates } from '@/lib/editor/templates'

const details = {
  title: 'Drafts now sync while you type',
  description: 'Offline edits merge by themselves the next time you connect.',
  domain: 'yoursite.com',
}

/** One design, shown the way each app unfurls it. */
export function Places() {
  const [place, setPlace] = useState<LinkPlace>('X')
  const design = useMemo(
    () => (findTemplate('changelog') ?? templates[0]).design,
    [],
  )
  return (
    <div className="mx-auto grid max-w-[960px] gap-7 px-4 md:px-8">
      <Segmented
        label="App"
        value={place}
        options={linkPlaces.map((value) => ({ value, label: value }))}
        onChange={setPlace}
        className="mx-auto w-full max-w-[620px]"
      />
      <div className="@container grid min-h-[320px] items-start lg:min-h-[600px]">
        <LinkCard place={place} design={design} width={1600} {...details} />
      </div>
    </div>
  )
}
