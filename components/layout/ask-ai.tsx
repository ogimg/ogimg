'use client'

import type { MouseEvent } from 'react'
import { toast } from 'sonner'
import { BrandLogo } from '@/components/brand/brand-logo'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { type Assistant, assistants } from '@/constants/ask-ai'

function open(href: string) {
  window.open(href, '_blank', 'noopener,noreferrer')
}

/** Copies the question first, so there is something to paste on the other side. */
async function copyThenOpen({ name, href, paste = '' }: Assistant) {
  try {
    await navigator.clipboard.writeText(paste)
  } catch {
    return open(href)
  }
  toast('Question copied', {
    description: `Paste it into ${name}.`,
    action: { label: `Open ${name}`, onClick: () => open(href) },
  })
}

/** One button for each assistant, with a question about ogimg ready to send. */
export const AskAi = () => (
  <ul className="flex flex-wrap gap-2">
    {assistants.map((assistant) => {
      const { name, logo, href, paste } = assistant
      const onClick = (event: MouseEvent) => {
        event.preventDefault()
        copyThenOpen(assistant)
      }
      return (
        <li key={name}>
          <Tooltip label={`Ask ${name}`}>
            <Button asChild size="icon">
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={`Ask ${name} about ogimg`}
                onClick={paste ? onClick : undefined}
              >
                <BrandLogo
                  brand={{ id: logo, name }}
                  className="size-5 shrink-0"
                />
              </a>
            </Button>
          </Tooltip>
        </li>
      )
    })}
  </ul>
)
