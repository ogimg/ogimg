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
      className="h-15 rounded-[22px] bg-panel shadow-float [&_button]:h-12 [&_button]:rounded-2xl [&_button]:px-5 [&_button]:text-[15px]"
    />
  )
}
