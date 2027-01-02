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
      className="h-15 bg-panel pl-5 shadow-float [&_button]:h-12 [&_button]:px-5.5 [&_button]:text-[15px]"
    />
  )
}
