'use client'

import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { LinkField, Segmented } from '@/components/fields'
import type { Scheme } from '@/lib/capture/types'
import { useCommands } from '../use-commands'

/** The last choices. Kept while the editor is, so repeats are quick. */
let last: { want: Want; scheme: Scheme } = { want: 'page', scheme: 'light' }

export function SchemeField({
  value,
  onChange,
}: {
  value: Scheme
  onChange: (scheme: Scheme) => void
}) {
  return (
    <Segmented<Scheme>
      label="Site theme"
      value={value}
      options={[
        {
          value: 'light',
          label: (
            <>
              <Sun /> Light
            </>
          ),
        },
        {
          value: 'dark',
          label: (
            <>
              <Moon /> Dark
            </>
          ),
        },
      ]}
      onChange={onChange}
    />
  )
}

/** The top of the page, any part of it, or the image the site has now. */
type Want = 'page' | 'part' | 'card'

/** Asks for a link, what to bring from it and the theme to open it in. */
export function WebsiteForm({ onDone }: { onDone?: () => void }) {
  const commands = useCommands()
  const [choice, setChoice] = useState(last)
  const { want, scheme } = choice

  function change(patch: Partial<typeof last>) {
    last = { ...choice, ...patch }
    setChoice(last)
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <LinkField
        autoFocus
        onSubmit={(address) => {
          if (want === 'part') commands.openPage(address, scheme)
          else void commands.addWebsite(address, scheme, want)
          onDone?.()
        }}
      />
      <Segmented<Want>
        label="What to bring"
        value={want}
        options={[
          { value: 'page', label: 'Page', title: 'Top of the page' },
          { value: 'part', label: 'Part', title: 'Any part of the page' },
          { value: 'card', label: 'OG image', title: 'The site’s OG image' },
        ]}
        onChange={(next) => change({ want: next })}
      />
      <SchemeField
        value={scheme}
        onChange={(next) => change({ scheme: next })}
      />
    </div>
  )
}
