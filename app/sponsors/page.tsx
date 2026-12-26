import { ArrowUpRight, Coffee, Github, Heart, Star } from 'lucide-react'
import type { Metadata } from 'next'
import { Horizon } from '@/components/dither/horizon'
import { Hairline } from '@/components/layout/hairline'
import { SitePage, SiteSection } from '@/components/site/site-page'
import { UpiCard } from '@/components/site/upi-card'
import { Button } from '@/components/ui/button'
import { SPONSORS_LINKS } from '@/constants/constant'
import { SOCIAL_LINKS } from '@/constants/site'
import { type Sponsor, sponsors } from '@/constants/sponsors'

export const metadata: Metadata = {
  title: 'Sponsors – ogimg',
  description:
    'ogimg is free and open source. These are the people and companies that keep it going, and the ways to join them.',
  alternates: { canonical: '/sponsors' },
}

const SponsorCard = ({ name, url, logo, note }: Sponsor) => (
  <li>
    <a
      href={url}
      target="_blank"
      rel="noreferrer sponsored"
      className="pressable group grid h-44 content-between rounded-[22px] bg-panel p-6 shadow-panel"
    >
      <span className="flex items-start justify-between">
        {logo ? (
          // biome-ignore lint/performance/noImgElement: a small SVG needs no resizing.
          <img src={logo} alt="" className="h-9 w-auto max-w-[70%]" />
        ) : (
          <span className="font-display font-medium text-2xl tracking-[-0.04em]">
            {name}
          </span>
        )}
        <ArrowUpRight
          aria-hidden
          className="size-4.5 text-faint transition-colors group-hover:text-foreground"
        />
      </span>
      <span className="text-[15px] text-muted-foreground">
        <span className="font-medium text-foreground">{name}</span>
        <br />
        {note}
      </span>
    </a>
  </li>
)

/** An honest empty space, on the same paper as an empty canvas. */
const OpenSpot = () => (
  <div className="sheet relative grid min-h-72 place-items-center overflow-hidden rounded-[22px] bg-panel p-5 shadow-panel">
    <div className="relative grid max-w-sm justify-items-center gap-3 rounded-[28px] bg-panel p-7 text-center shadow-float">
      <h3 className="font-display font-medium text-[22px] tracking-[-0.035em]">
        Nobody yet
      </h3>
      <p className="text-[15px] text-muted-foreground leading-relaxed">
        This space is waiting for the first name and logo.
      </p>
      <Button variant="secondary" asChild className="mt-1">
        <a href={SPONSORS_LINKS.github} target="_blank" rel="noreferrer">
          <Heart /> Be the first
        </a>
      </Button>
    </div>
  </div>
)

const ways = [
  {
    name: 'GitHub Sponsors',
    text: 'Once or every month, through your GitHub account.',
    href: SPONSORS_LINKS.github,
    icon: Github,
  },
  {
    name: 'Buy Me a Coffee',
    text: 'A one-off thank you, with a card.',
    href: SPONSORS_LINKS.buymeacoffee,
    icon: Coffee,
  },
]

export default function SponsorsPage() {
  return (
    <SitePage
      title="Help keep ogimg free"
      intro="No accounts, no ads, nothing to buy. If ogimg saves you time, this is how you can give some back."
      action={
        <Button variant="primary" size="lg" asChild>
          <a href={SPONSORS_LINKS.github} target="_blank" rel="noreferrer">
            <Heart /> Sponsor ogimg
          </a>
        </Button>
      }
    >
      <Hairline />
      <SiteSection
        title="Sponsors"
        text="People and companies that keep ogimg going."
      >
        {sponsors.length ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {sponsors.map((sponsor) => (
              <SponsorCard key={sponsor.url} {...sponsor} />
            ))}
          </ul>
        ) : (
          <OpenSpot />
        )}
      </SiteSection>
      <Hairline />
      <SiteSection title="Ways to give" text="Any amount helps.">
        <div className="grid gap-4 sm:grid-cols-2">
          {ways.map(({ name, text, href, icon: Icon }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="pressable group grid content-between gap-8 rounded-[22px] bg-panel p-6 shadow-panel"
            >
              <span className="flex justify-between">
                <Icon aria-hidden className="size-6" />
                <ArrowUpRight
                  aria-hidden
                  className="size-4.5 text-faint transition-[color,transform] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                />
              </span>
              <span>
                <span className="block font-medium text-[17px]">{name}</span>
                <span className="text-[15px] text-muted-foreground">
                  {text}
                </span>
              </span>
            </a>
          ))}
          <UpiCard />
        </div>
      </SiteSection>
      <Hairline />
      <SiteSection title="Without money" text="This helps just as much.">
        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" size="lg" asChild>
            <a href={SOCIAL_LINKS.github} target="_blank" rel="noreferrer">
              <Star /> Star it on GitHub
            </a>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <a
              href={SOCIAL_LINKS.githubIssues}
              target="_blank"
              rel="noreferrer"
            >
              Report a problem
            </a>
          </Button>
        </div>
      </SiteSection>
      <div className="relative h-[clamp(260px,34vw,400px)] overflow-hidden">
        <Horizon />
      </div>
    </SitePage>
  )
}
