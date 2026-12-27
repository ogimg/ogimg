'use client'

import { ArrowUpRight, Github } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/components/brand/logo'
import { LogoMenu } from '@/components/brand/logo-menu'
import { SoundMenu } from '@/components/theme/sound-menu'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { SOCIAL_LINKS } from '@/constants/site'
import { cn } from '@/lib/utils'

const links = [
  { href: '/#features', label: 'Features' },
  { href: '/#templates', label: 'Templates' },
  { href: '/projects', label: 'Projects' },
  { href: '/#faq', label: 'FAQ' },
]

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

/**
 * Hangs from the top edge while you are at the top of the page, then lets go
 * and floats once you scroll.
 */
export function Navbar() {
  const [floating, setFloating] = useState(false)
  const marker = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!marker.current) return
    // An observer costs nothing while scrolling, unlike a scroll listener.
    const observer = new IntersectionObserver(([entry]) =>
      setFloating(!entry.isIntersecting),
    )
    observer.observe(marker.current)
    return () => observer.disconnect()
  }, [])

  const layer = 'absolute inset-0 transition-opacity duration-300 ease-out'
  return (
    <>
      <span ref={marker} aria-hidden className="absolute top-0 h-10 w-px" />
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-6">
        <div
          className={cn(
            'pointer-events-auto relative w-full max-w-[800px] transition-transform duration-500 ease-out',
            floating && 'translate-y-2.5',
          )}
        >
          <div className={cn(layer, floating && 'opacity-0')}>
            <Ear side="left" />
            <Ear side="right" />
            <div className="size-full rounded-b-[24px] bg-panel" />
          </div>
          <div
            className={cn(
              layer,
              'rounded-[22px] bg-panel/88 shadow-float backdrop-blur-xl backdrop-saturate-150',
              !floating && 'opacity-0',
            )}
          />
          <nav
            aria-label="Main"
            className="relative flex h-[60px] items-center justify-between gap-2 pr-2.5 pl-4"
          >
            <LogoMenu>
              <Link
                href="/"
                aria-label="ogimg home"
                className="pressable rounded-xl py-1.5 pr-1.5"
              >
                <Logo />
              </Link>
            </LogoMenu>
            <div className="flex items-center gap-0.5 max-md:hidden">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-xl px-3.5 py-2 font-medium text-muted-foreground text-sm transition-colors duration-150 hover:bg-foreground/[0.05] hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="flex items-center">
              <Tooltip label="View source" side="bottom">
                <Button
                  variant="ghost"
                  size="icon"
                  asChild
                  className="max-sm:hidden"
                >
                  <a
                    href={SOCIAL_LINKS.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="ogimg on GitHub"
                  >
                    <Github />
                  </a>
                </Button>
              </Tooltip>
              <span className="contents max-sm:hidden">
                <SoundMenu />
              </span>
              <ThemeToggle />
              <Button variant="primary" asChild className="group ml-1.5">
                <Link href="/editor">
                  Open editor
                  <ArrowUpRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      </header>
    </>
  )
}
