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
  domain: 'tidewater.app',
}

/** One design, shown the way each app unfurls it. */
export function Places() {
  const [place, setPlace] = useState<LinkPlace>('X')
  const design = useMemo(
    () => (findTemplate('changelog') ?? templates[0]).design,
    [],
  )
  return (
    <div className="mx-auto grid max-w-[620px] gap-6 px-4 md:px-6">
      <Segmented
        label="App"
        value={place}
        options={linkPlaces.map((value) => ({ value, label: value }))}
        onChange={setPlace}
      />
      <div className="grid min-h-[320px] items-start sm:min-h-[440px]">
        <LinkCard place={place} design={design} width={1100} {...details} />
      </div>
    </div>
  )
}
