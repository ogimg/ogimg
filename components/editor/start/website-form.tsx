'use client'

import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { LinkField, Segmented } from '@/components/fields'
import type { Scheme } from '@/lib/capture/types'
import { useCommands } from '../use-commands'

/** The theme a site opens in. Kept while the editor is, so repeats are quick. */
let last: Scheme = 'light'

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

/** Asks for a link and the theme to open it in. */
export function WebsiteForm({ onDone }: { onDone?: () => void }) {
  const commands = useCommands()
  const [scheme, setScheme] = useState(last)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <LinkField
        autoFocus
        onSubmit={(address) => {
          void commands.addWebsite(address, scheme)
          onDone?.()
        }}
      />
      <SchemeField
        value={scheme}
        onChange={(next) => {
          last = next
          setScheme(next)
        }}
      />
    </div>
  )
}
