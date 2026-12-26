import { Globe } from 'lucide-react'
import type { ReactNode } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { findTemplate, templates } from '@/lib/editor/templates'

const link = {
  title: 'A podcast about quiet machines',
  site: 'yoursite.com',
}

function Message({
  time,
  text,
  children,
}: {
  time: string
  text: string
  children: ReactNode
}) {
  return (
    <div className="grid content-start gap-3 rounded-[26px] bg-panel p-5 shadow-panel md:p-6">
      <div className="flex items-center gap-3">
        <span className="size-9 rounded-full bg-linear-135 from-ink/70 to-ink/20" />
        <span className="font-medium text-sm">Noor</span>
        <span className="text-faint text-xs">{time}</span>
      </div>
      <p className="text-[15px]">
        {text}{' '}
        <span className="text-ink underline decoration-ink/40 underline-offset-3">
          {link.site}
        </span>
      </p>
      {children}
    </div>
  )
}

/** The same message with and without a cover. */
export function Compare() {
  const cover = (findTemplate('frequency') ?? templates[0]).design
  return (
    <div className="mx-auto grid max-w-[1000px] items-center gap-5 px-4 md:grid-cols-[0.82fr_1.18fr] md:px-8">
      <Message time="9:12" text="New episode is up">
        <div className="flex items-center gap-3 rounded-2xl bg-tile p-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-tile-strong text-faint">
            <Globe className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm">{link.title}</span>
            <span className="text-muted-foreground text-xs">{link.site}</span>
          </span>
        </div>
      </Message>
      <Message time="9:14" text="New episode is up">
        <div className="overflow-hidden rounded-2xl bg-tile">
          <DesignPreview
            design={cover}
            width={1000}
            label="The podcast’s link with a cover"
          />
          <p className="px-4 pt-3 font-medium text-sm">{link.title}</p>
          <p className="px-4 pb-3.5 text-muted-foreground text-xs">
            {link.site}
          </p>
        </div>
      </Message>
    </div>
  )
}
