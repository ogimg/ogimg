import { Github, Heart } from 'lucide-react'
import Link from 'next/link'
import { RiTwitterXLine } from 'react-icons/ri'
import { Logo } from '@/components/brand/logo'
import { LogoMenu } from '@/components/brand/logo-menu'
import { Scramble } from '@/components/motion/scramble'
import {
  isExternal,
  legalLinks,
  machineLinks,
  productLinks,
  projectLinks,
  type SiteLink,
} from '@/constants/pages'
import { LICENSE, SITE_URL, SOCIAL_LINKS } from '@/constants/site'
import { AskAi } from './ask-ai'
import { Hairline, Rails } from './hairline'

const socials = [
  { label: 'ogimg on GitHub', href: SOCIAL_LINKS.github, icon: Github },
  { label: 'ogimg on X', href: SOCIAL_LINKS.x, icon: RiTwitterXLine },
  { label: 'Sponsor ogimg', href: '/sponsors', icon: Heart },
]

const columns = [
  { title: 'Product', links: productLinks },
  { title: 'Project', links: projectLinks },
  { title: 'Plain text', links: machineLinks },
]

const underlined =
  'font-medium underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:text-foreground hover:decoration-foreground'

const quiet =
  'rounded-md text-[15px] text-muted-foreground transition-colors duration-150 hover:text-foreground'

/** Pages open in place. Other sites and plain files get a tab of their own. */
function FooterLink({ label, href, about }: SiteLink) {
  const file = /\.\w+$/.test(href)
  if (isExternal(href) || file)
    return (
      <a
        href={href}
        title={about}
        target={href.startsWith('mailto:') ? undefined : '_blank'}
        rel="noreferrer"
        className={quiet}
      >
        {label}
      </a>
    )
  return (
    <Link href={href} title={about} className={quiet}>
      {label}
    </Link>
  )
}

export function Footer() {
  return (
    <footer>
      <Rails>
        <Hairline />
        <div className="grid gap-x-8 gap-y-12 px-6 py-14 md:px-10 lg:grid-cols-[1.5fr_2fr]">
          <div className="flex flex-col items-start gap-4">
            <LogoMenu>
              <Link
                href="/"
                aria-label="ogimg home"
                className="pressable rounded-xl"
              >
                <Logo />
              </Link>
            </LogoMenu>
            <p className="text-[17px] text-muted-foreground leading-relaxed">
              Open-source Open Graph image generator.
              <br />
              Built for creators, developers, and everyone.
            </p>
            <div className="mt-4">
              <h2 className="mb-3 font-medium text-sm">
                Ask AI about {new URL(SITE_URL).host}
              </h2>
              <AskAi />
            </div>
            <nav aria-label="Social links" className="-ml-2.5 mt-auto flex">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={isExternal(href) ? '_blank' : undefined}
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
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {columns.map(({ title, links }) => (
              <nav key={title} aria-label={title}>
                <h2 className="mb-3.5 font-medium text-sm">{title}</h2>
                <ul className="grid gap-2.5">
                  {links.map((link) => (
                    <li key={link.href}>
                      <FooterLink {...link} />
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <Hairline />
        <div className="flex flex-col gap-2 px-6 py-7 text-[13px] text-muted-foreground sm:flex-row sm:justify-between md:px-10">
          <p>
            © {new Date().getFullYear()}{' '}
            <a href={SITE_URL} className={underlined}>
              OG Img
            </a>
            . Open source under{' '}
            <a
              href={LICENSE.url}
              target="_blank"
              rel="noreferrer"
              className={underlined}
            >
              {LICENSE.name}
            </a>
            .
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {legalLinks.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="rounded-md transition-colors duration-150 hover:text-foreground"
              >
                {label}
              </Link>
            ))}
            <p>
              Built by{' '}
              <a
                href={SOCIAL_LINKS.author.x}
                target="_blank"
                rel="noreferrer"
                className={underlined}
              >
                <Scramble>Megh</Scramble>
              </a>
            </p>
          </div>
        </div>
      </Rails>
    </footer>
  )
}
