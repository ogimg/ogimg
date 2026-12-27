import { Github } from 'lucide-react'
import Link from 'next/link'
import { RiTwitterXLine } from 'react-icons/ri'
import { Logo } from '@/components/brand/logo'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { SOCIAL_LINKS } from '@/constants/site'
import { cn } from '@/lib/utils'

/** The curve that joins the bar to the top edge of the window. */
const Ear = ({ side }: { side: 'left' | 'right' }) => (
  <span
    aria-hidden
    className={cn(
      'absolute top-0 size-5',
      side === 'left'
        ? '-left-[19px] bg-[radial-gradient(circle_at_0_100%,transparent_19.5px,var(--panel)_20px)]'
        : '-right-[19px] bg-[radial-gradient(circle_at_100%_100%,transparent_19.5px,var(--panel)_20px)]',
    )}
  />
)

const socials = [
  { label: 'ogimg on X', href: SOCIAL_LINKS.x, icon: RiTwitterXLine },
  { label: 'ogimg on GitHub', href: SOCIAL_LINKS.github, icon: Github },
]

export const Navbar = () => (
  <header className="pointer-events-none absolute inset-x-0 top-0 z-40 flex justify-center px-6">
    <div className="pointer-events-auto relative flex h-[60px] w-full max-w-[440px] items-center justify-between rounded-b-[24px] bg-panel pr-2.5 pl-4">
      <Ear side="left" />
      <Ear side="right" />
      <Link
        href="/"
        aria-label="ogimg home"
        className="pressable rounded-xl py-1.5 pr-1.5"
      >
        <Logo />
      </Link>
      <div className="flex items-center">
        {socials.map(({ label, href, icon: Icon }) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            title={label}
            className="pressable grid size-10 place-items-center rounded-[13px] text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground"
          >
            <Icon className="size-[18px]" />
          </a>
        ))}
        <ThemeToggle />
      </div>
    </div>
  </header>
)
