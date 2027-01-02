import type { Metadata } from 'next'
import Link from 'next/link'
import { RiTwitterXLine } from 'react-icons/ri'
import { Changelog } from '@/components/changelog'
import { SitePage } from '@/components/site/site-page'
import { Button } from '@/components/ui/button'
import { SOCIAL_LINKS } from '@/constants/site'

export const metadata: Metadata = {
  title: 'Changelog – ogimg',
  description: 'What is new in ogimg, month by month, in plain words.',
  alternates: { canonical: '/changelog' },
}

export default function ChangelogPage() {
  return (
    <SitePage
      title="What is new"
      intro="The things that changed in ogimg, month by month. Only what you can see or use, in plain words."
      action={
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="primary" size="lg" asChild>
            <Link href="/editor">Open editor</Link>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <a href={SOCIAL_LINKS.x} target="_blank" rel="noreferrer">
              <RiTwitterXLine /> Follow along
            </a>
          </Button>
        </div>
      }
    >
      <Changelog />
    </SitePage>
  )
}
