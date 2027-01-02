import {
  ArrowUpRight,
  Bug,
  GalleryVerticalEnd,
  Github,
  Heart,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { SOCIAL_LINKS } from '@/constants/site'

const ways: { title: string; text: string; href: string; icon: LucideIcon }[] =
  [
    {
      title: 'Show what you made',
      text: 'Send a card from your site, and it can be in the showcase.',
      href: '/showcase',
      icon: GalleryVerticalEnd,
    },
    {
      title: 'Tell us what is missing',
      text: 'A bug, an idea, a template you wish was there.',
      href: SOCIAL_LINKS.githubIssues,
      icon: Bug,
    },
    {
      title: 'Read and change the code',
      text: 'The whole thing is on GitHub. Help is welcome.',
      href: SOCIAL_LINKS.github,
      icon: Github,
    },
    {
      title: 'Keep it going',
      text: 'There is nothing to buy, but you can be a sponsor.',
      href: '/sponsors',
      icon: Heart,
    },
  ]

const row =
  'group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-[18px] py-4'

/** Four ways to help, each one a line that leads there. */
export const TakePart = () => (
  <ul className="-my-4 divide-y divide-hairline">
    {ways.map(({ title, text, href, icon: Icon }) => (
      <li key={title}>
        <Link
          href={href}
          {...(!href.startsWith('/') && {
            target: '_blank',
            rel: 'noreferrer',
          })}
          className={row}
        >
          <span className="grid size-12 place-items-center rounded-[15px] bg-tile">
            <Icon aria-hidden className="size-[22px]" strokeWidth={1.75} />
          </span>
          <span>
            <span className="block font-medium text-[17px] tracking-[-0.015em]">
              {title}
            </span>
            <span className="block text-[15px] text-muted-foreground">
              {text}
            </span>
          </span>
          <ArrowUpRight
            aria-hidden
            className="size-4.5 text-faint transition-[color,translate] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
          />
        </Link>
      </li>
    ))}
  </ul>
)
