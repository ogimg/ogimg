'use client'

import { DesignPreview } from '@/components/design-preview'
import type { Design } from '@/lib/editor/types'
import { cn } from '@/lib/utils'

export const linkPlaces = [
  'X',
  'LinkedIn',
  'Slack',
  'Discord',
  'Messages',
] as const
export type LinkPlace = (typeof linkPlaces)[number]

export type LinkDetails = { title: string; description: string; domain: string }

type LinkCardProps = LinkDetails & {
  place: LinkPlace
  design: Design
  width?: number
}

const Lines = ({ widths }: { widths: string[] }) => (
  <span className="grid gap-1.5">
    {widths.map((width) => (
      <span
        key={width}
        className="h-2 rounded-full bg-foreground/10"
        style={{ width }}
      />
    ))}
  </span>
)

const Avatar = ({ className }: { className?: string }) => (
  <span
    className={cn('size-9 shrink-0 rounded-full bg-foreground/12', className)}
  />
)

/**
 * How a link unfurls in each app. Simplified, and drawn from the live design.
 * Pictures in a chat grow when the card sits in a wide `@container`.
 */
export function LinkCard({
  place,
  design,
  title,
  description,
  domain,
  width = 1000,
}: LinkCardProps) {
  const image = (
    <DesignPreview
      design={design}
      width={width}
      label={`${title}, as shown on ${place}`}
    />
  )

  if (place === 'X')
    return (
      <div className="flex gap-3 rounded-[22px] bg-panel p-4 shadow-panel">
        <Avatar />
        <div className="grid min-w-0 flex-1 gap-3 pt-1">
          <Lines widths={['34%', '78%']} />
          <div>
            <div className="relative overflow-hidden rounded-2xl shadow-panel">
              {image}
              <span className="absolute bottom-3 left-3 max-w-[85%] truncate rounded-md bg-black/75 px-2 py-0.5 text-[13px] text-white">
                {title}
              </span>
            </div>
            <p className="mt-1.5 text-[13px] text-muted-foreground">
              From {domain}
            </p>
          </div>
        </div>
      </div>
    )

  if (place === 'LinkedIn')
    return (
      <div className="overflow-hidden rounded-[22px] bg-panel shadow-panel">
        <div className="flex items-center gap-3 p-4">
          <Avatar />
          <div className="flex-1">
            <Lines widths={['42%', '26%']} />
          </div>
        </div>
        {image}
        <div className="bg-tile px-4 py-3">
          <p className="truncate font-semibold text-sm">{title}</p>
          <p className="text-muted-foreground text-xs">{domain}</p>
        </div>
      </div>
    )

  if (place === 'Slack')
    return (
      <div className="flex gap-3 rounded-[22px] bg-panel p-4 shadow-panel">
        <Avatar className="rounded-lg" />
        <div className="grid min-w-0 flex-1 gap-2.5 pt-1">
          <Lines widths={['30%']} />
          <div className="border-foreground/15 border-l-4 pl-3">
            <p className="font-semibold text-[13px]">{domain}</p>
            <p className="truncate font-semibold text-ink text-sm">{title}</p>
            <p className="line-clamp-2 text-[13px] text-muted-foreground">
              {description}
            </p>
            <div className="mt-2 max-w-[360px] @3xl:max-w-[720px] overflow-hidden rounded-lg shadow-panel">
              {image}
            </div>
          </div>
        </div>
      </div>
    )

  if (place === 'Discord')
    return (
      <div className="flex gap-3 rounded-[22px] bg-[#1e1f24] p-4 text-[#e6e6ea] shadow-panel">
        <span className="size-9 shrink-0 rounded-full bg-white/15" />
        <div className="grid min-w-0 flex-1 gap-2.5 pt-1.5">
          <span className="h-2 w-[28%] rounded-full bg-white/15" />
          <div className="max-w-[420px] @3xl:max-w-[760px] rounded-lg border-[#8496ff] border-l-4 bg-[#2a2c33] p-3">
            <p className="text-white/60 text-xs">{domain}</p>
            <p className="mt-1 truncate font-semibold text-[#8fb4ff] text-sm">
              {title}
            </p>
            <p className="line-clamp-2 text-[13px] text-white/75">
              {description}
            </p>
            <div className="mt-2.5 overflow-hidden rounded-md">{image}</div>
          </div>
        </div>
      </div>
    )

  return (
    <div className="flex flex-col items-end rounded-[22px] bg-panel p-4 shadow-panel">
      <div className="w-[78%] overflow-hidden rounded-[20px] rounded-br-md bg-tile">
        {image}
        <div className="px-3.5 py-2.5">
          <p className="truncate font-medium text-sm">{title}</p>
          <p className="text-muted-foreground text-xs">{domain}</p>
        </div>
      </div>
      <p className="mt-1.5 pr-1 text-muted-foreground text-xs">Delivered</p>
    </div>
  )
}
