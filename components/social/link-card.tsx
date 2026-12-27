'use client'

import {
  Bookmark,
  ChartNoAxesColumn,
  Heart,
  type LucideIcon,
  MessageCircle,
  MessageSquareText,
  Repeat2,
  Send,
  ThumbsUp,
} from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import type { IconType } from 'react-icons'
import {
  FaComment,
  FaDiscord,
  FaLinkedinIn,
  FaSlack,
  FaXTwitter,
} from 'react-icons/fa6'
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

export const placeIcons: Record<LinkPlace, IconType> = {
  X: FaXTwitter,
  LinkedIn: FaLinkedinIn,
  Slack: FaSlack,
  Discord: FaDiscord,
  Messages: FaComment,
}

export type LinkDetails = { title: string; description: string; domain: string }

type LinkCardProps = LinkDetails & {
  place: LinkPlace
  design: Design
  width?: number
  /** Light or dark mode in the app. Without it, the page decides. */
  scheme?: 'light' | 'dark'
}

/** The colors each app uses at night: its page, then its cards. */
const night: Record<LinkPlace, [string, string]> = {
  X: ['#000000', '#16181c'],
  LinkedIn: ['#1b1f23', '#293138'],
  Slack: ['#1a1d21', '#222529'],
  Discord: ['#313338', '#2b2d31'],
  Messages: ['#0b0b0d', '#26262a'],
}

const nightOf = (place: LinkPlace) => {
  const [panel, tile] = night[place]
  return { '--panel': panel, '--tile': tile } as CSSProperties
}

const Avatar = ({ className }: { className?: string }) => (
  <span
    className={cn(
      'size-10 shrink-0 rounded-full bg-linear-135 from-ink/75 to-ink/20',
      className,
    )}
  />
)

const Name = ({ children }: { children: ReactNode }) => (
  <p className="text-[14px] text-muted-foreground leading-5">
    <span className="font-semibold text-foreground">You</span> {children}
  </p>
)

const Actions = ({
  icons,
  className,
}: {
  icons: LucideIcon[]
  className?: string
}) => (
  <div aria-hidden className={cn('flex justify-between text-faint', className)}>
    {icons.map((Icon) => (
      <Icon key={Icon.displayName} className="size-[18px]" />
    ))}
  </div>
)

function CardBody({
  place,
  title,
  description,
  domain,
  image,
}: LinkDetails & { place: LinkPlace; image: ReactNode }) {
  if (place === 'X')
    return (
      <div className="flex gap-3 p-4">
        <Avatar />
        <div className="grid min-w-0 flex-1 gap-2.5">
          <div>
            <Name>@you · now</Name>
            <p className="text-[15px]">Just published this.</p>
          </div>
          <div>
            <div className="relative overflow-hidden rounded-2xl shadow-[0_0_0_1px_var(--hairline)]">
              {image}
              <span className="absolute bottom-3 left-3 max-w-[85%] truncate rounded-md bg-black/75 px-2 py-0.5 text-[13px] text-white">
                {title}
              </span>
            </div>
            <p className="mt-1.5 text-[13px] text-muted-foreground">
              From {domain}
            </p>
          </div>
          <Actions
            icons={[MessageCircle, Repeat2, Heart, ChartNoAxesColumn, Bookmark]}
            className="max-w-[420px] pt-0.5"
          />
        </div>
      </div>
    )

  if (place === 'LinkedIn')
    return (
      <>
        <div className="flex items-center gap-3 p-4 pb-3">
          <Avatar className="size-11" />
          <div>
            <p className="font-semibold text-[14px]">You</p>
            <p className="text-muted-foreground text-xs">Just now</p>
          </div>
        </div>
        <p className="px-4 pb-3 text-[14px]">Just published this.</p>
        {image}
        <div className="bg-tile px-4 py-3">
          <p className="truncate font-semibold text-sm">{title}</p>
          <p className="text-muted-foreground text-xs">{domain}</p>
        </div>
        <Actions
          icons={[ThumbsUp, MessageSquareText, Repeat2, Send]}
          className="justify-around px-4 py-3.5"
        />
      </>
    )

  if (place === 'Slack')
    return (
      <div className="flex gap-3 p-4">
        <Avatar className="rounded-lg" />
        <div className="grid min-w-0 flex-1 gap-2">
          <div>
            <Name>
              <span className="text-xs">9:41 AM</span>
            </Name>
            <p className="truncate text-[15px] text-ink">https://{domain}</p>
          </div>
          <div className="border-foreground/15 border-l-4 pl-3">
            <p className="font-semibold text-[13px]">{domain}</p>
            <p className="truncate font-semibold text-ink text-sm">{title}</p>
            <p className="line-clamp-2 text-[13px] text-muted-foreground">
              {description}
            </p>
            <div className="mt-2 max-w-[380px] @3xl:max-w-[720px] overflow-hidden rounded-lg shadow-[0_0_0_1px_var(--hairline)]">
              {image}
            </div>
          </div>
        </div>
      </div>
    )

  if (place === 'Discord')
    return (
      <div className="flex gap-3 p-4">
        <Avatar />
        <div className="grid min-w-0 flex-1 gap-2">
          <div>
            <Name>
              <span className="text-xs">Today at 9:41 AM</span>
            </Name>
            <p className="truncate text-[15px] text-ink">https://{domain}</p>
          </div>
          <div className="max-w-[440px] @3xl:max-w-[760px] rounded-lg border-ink border-l-4 bg-tile p-3">
            <p className="truncate font-semibold text-ink text-sm">{title}</p>
            <p className="line-clamp-2 text-[13px] text-foreground/80">
              {description}
            </p>
            <div className="mt-2.5 overflow-hidden rounded-md">{image}</div>
          </div>
        </div>
      </div>
    )

  return (
    <div className="flex flex-col items-end p-4 pt-8">
      <div className="w-[82%] overflow-hidden rounded-[20px] rounded-br-md bg-tile">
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

/**
 * How a link unfurls in each app. Simplified, and drawn from the live design.
 * Pictures in a chat grow when the card sits in a wide `@container`.
 */
export function LinkCard({
  design,
  width = 1000,
  scheme,
  ...details
}: LinkCardProps) {
  const { place, title } = details
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[22px] bg-panel text-foreground shadow-float',
        scheme,
      )}
      style={scheme === 'dark' ? nightOf(place) : undefined}
    >
      <CardBody
        {...details}
        image={
          <DesignPreview
            design={design}
            width={width}
            label={`${title}, as shown on ${place}`}
          />
        }
      />
    </div>
  )
}
