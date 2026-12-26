'use client'

import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { LinkField, Segmented } from '@/components/fields'
import type { Scheme } from '@/lib/capture/types'
import { useCommands } from '../use-commands'

/** The last choices. Kept while the editor is, so repeats are quick. */
let last: { part: Part; scheme: Scheme } = { part: 'top', scheme: 'light' }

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

/** Whether a link brings the top of its page or opens it to choose from. */
type Part = 'top' | 'any'

/** Asks for a link, the part of the page to use and the theme to open it in. */
export function WebsiteForm({ onDone }: { onDone?: () => void }) {
  const commands = useCommands()
  const [choice, setChoice] = useState(last)
  const { part, scheme } = choice

  function change(patch: Partial<typeof last>) {
    last = { ...choice, ...patch }
    setChoice(last)
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <LinkField
        autoFocus
        onSubmit={(address) => {
          if (part === 'any') commands.openPage(address, scheme)
          else void commands.addWebsite(address, scheme)
          onDone?.()
        }}
      />
      <Segmented<Part>
        label="Part of the page"
        value={part}
        options={[
          { value: 'top', label: 'Top of page' },
          { value: 'any', label: 'Choose a part' },
        ]}
        onChange={(next) => change({ part: next })}
      />
      <SchemeField
        value={scheme}
        onChange={(next) => change({ scheme: next })}
      />
    </div>
  )
}
