import { Github, Heart } from 'lucide-react'
import Link from 'next/link'
import { RiTwitterXLine } from 'react-icons/ri'
import { Logo } from '@/components/brand/logo'
import { Scramble } from '@/components/motion/scramble'
import { SPONSORS_LINKS } from '@/constants/constant'
import { SITE_URL, SOCIAL_LINKS } from '@/constants/site'
import { Hairline, Rails } from './hairline'

const socials = [
  { label: 'ogimg on GitHub', href: SOCIAL_LINKS.github, icon: Github },
  { label: 'ogimg on X', href: SOCIAL_LINKS.x, icon: RiTwitterXLine },
  { label: 'Sponsor ogimg', href: SPONSORS_LINKS.github, icon: Heart },
]

const underlined =
  'font-medium underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:text-foreground hover:decoration-foreground'

export function Footer() {
  return (
    <footer>
      <Rails>
        <Hairline />
        <div className="flex flex-col gap-8 px-6 py-14 sm:flex-row sm:justify-between md:px-10">
          <div className="grid justify-items-start gap-4">
            <Link
              href="/"
              aria-label="ogimg home"
              className="pressable rounded-xl"
            >
              <Logo />
            </Link>
            <p className="text-[17px] text-muted-foreground leading-relaxed">
              Open-source Open Graph image generator.
              <br />
              Built for creators, developers, and everyone.
            </p>
          </div>
          <nav
            aria-label="Social links"
            className="-ml-2.5 flex sm:ml-0 sm:-mr-2.5"
          >
            {socials.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                title={label}
                className="pressable grid size-10 place-items-center rounded-xl text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground"
              >
                <Icon className="size-5" />
              </a>
            ))}
          </nav>
        </div>
        <Hairline />
        <div className="flex flex-col gap-2 px-6 py-7 text-[13px] text-muted-foreground sm:flex-row sm:justify-between md:px-10">
          <p>
            © {new Date().getFullYear()}{' '}
            <a href={SITE_URL} className={underlined}>
              OG Img
            </a>
            . All rights reserved.
          </p>
          <p>
            Built by{' '}
            <a
              href={SOCIAL_LINKS.author.website}
              target="_blank"
              rel="noreferrer"
              className={underlined}
            >
              <Scramble>Megh</Scramble>
            </a>
          </p>
        </div>
      </Rails>
    </footer>
  )
}
