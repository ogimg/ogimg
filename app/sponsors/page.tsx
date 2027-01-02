import { Bug, Heart } from 'lucide-react'
import type { Metadata } from 'next'
import { Horizon } from '@/components/dither/horizon'
import { Hairline } from '@/components/layout/hairline'
import { NoteCard } from '@/components/site/note-card'
import { SitePage, SiteSection } from '@/components/site/site-page'
import { StarButton } from '@/components/site/star-button'
import { CoffeeCard, GitHubCard, UpiCard } from '@/components/site/way-card'
import { SponsorWall } from '@/components/sponsors'
import { Button } from '@/components/ui/button'
import { SPONSORS_LINKS } from '@/constants/constant'
import { SOCIAL_LINKS } from '@/constants/site'

export const metadata: Metadata = {
  title: 'Sponsors – ogimg',
  description:
    'ogimg is free and open source. These are the people and companies that keep it going, and the ways to join them.',
  alternates: { canonical: '/sponsors' },
}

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
        <SponsorWall />
      </SiteSection>
      <Hairline />
      <SiteSection title="Ways to give" text="Any amount helps.">
        <ul className="grid gap-3.5 md:grid-cols-3">
          <GitHubCard />
          <CoffeeCard />
          <UpiCard />
        </ul>
      </SiteSection>
      <Hairline />
      <SiteSection title="Without money" text="This helps just as much.">
        <div className="flex flex-wrap gap-3">
          <StarButton />
          <Button variant="secondary" size="lg" asChild>
            <a
              href={SOCIAL_LINKS.githubIssues}
              target="_blank"
              rel="noreferrer"
            >
              <Bug className="text-danger" /> Report a problem
            </a>
          </Button>
        </div>
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Something else in mind?"
        text="A launch, a longer spot, a partnership. Pick one, and the note is half written."
      >
        <NoteCard />
      </SiteSection>
      <div className="relative h-[clamp(260px,34vw,400px)] overflow-hidden">
        <Horizon />
      </div>
    </SitePage>
  )
}
