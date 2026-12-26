'use client'

import { useRouter } from 'next/navigation'
import { LinkField } from '@/components/fields'

/** Takes a link straight to a finished preview in the editor. */
export function LinkStart() {
  const router = useRouter()
  return (
    <LinkField
      action="Make preview"
      onSubmit={(address) =>
        router.push(`/editor?${new URLSearchParams({ url: address })}`)
      }
      className="h-14 bg-panel pr-2 shadow-float [&_button]:h-10 [&_button]:px-4.5"
    />
  )
}
