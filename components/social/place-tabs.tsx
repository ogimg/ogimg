'use client'

import type { ComponentType } from 'react'
import {
  FaComment,
  FaDiscord,
  FaFacebook,
  FaLinkedin,
  FaWhatsapp,
  FaXTwitter,
} from 'react-icons/fa6'
import { Segmented } from '@/components/fields'
import { cn } from '@/lib/utils'
import { type LinkPlace, linkPlaces } from './link-card'

/** Slack's mark has four colors, so it cannot come from a one-color icon set. */
const SlackMark = ({ className }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className}>
    <title>Slack</title>
    <path
      fill="#e01e5a"
      d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522z"
    />
    <path
      fill="#36c5f0"
      d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521z"
    />
    <path
      fill="#2eb67d"
      d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522z"
    />
    <path
      fill="#ecb22e"
      d="M15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523z"
    />
  </svg>
)

/** Each app's mark in its own color. X follows the theme. */
const marks: Record<
  LinkPlace,
  {
    icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
    color: string
  }
> = {
  X: { icon: FaXTwitter, color: 'text-foreground' },
  Slack: { icon: SlackMark, color: '' },
  Facebook: { icon: FaFacebook, color: 'text-[#0866ff]' },
  LinkedIn: { icon: FaLinkedin, color: 'text-[#0a66c2] dark:text-[#3b8fe0]' },
  Discord: { icon: FaDiscord, color: 'text-[#5865f2]' },
  WhatsApp: { icon: FaWhatsapp, color: 'text-[#1fbf5c]' },
  Messages: { icon: FaComment, color: 'text-[#34c759]' },
}

const options = linkPlaces.map((value) => {
  const { icon: Icon, color } = marks[value]
  return {
    value,
    title: value,
    label: <Icon aria-hidden className={cn('!size-[19px]', color)} />,
  }
})

/** The apps a link can be shown in, by their marks. */
export const PlaceTabs = ({
  value,
  onChange,
  className,
}: {
  value: LinkPlace
  onChange: (place: LinkPlace) => void
  className?: string
}) => (
  <Segmented
    raised
    label="App"
    value={value}
    options={options}
    onChange={onChange}
    className={cn('w-full max-w-[372px]', className)}
  />
)
