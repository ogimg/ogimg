import { ArrowUpRight, CodeXml, Gift, HardDrive, Sprout } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Letter } from '@/components/about/letter'
import { TakePart } from '@/components/about/take-part'
import { inStock } from '@/components/landing/stock/counts'
import { Hairline } from '@/components/layout/hairline'
import { RollingNumber } from '@/components/motion/rolling-number'
import { Points } from '@/components/site/points'
import { SitePage, SiteSection } from '@/components/site/site-page'
import { Button } from '@/components/ui/button'
import { LICENSE, SOCIAL_LINKS } from '@/constants/site'

export const metadata: Metadata = {
  title: 'About – ogimg',
  description: 'Why ogimg exists, what it stands for and who makes it.',
  alternates: { canonical: '/about' },
}

const values = [
  {
    icon: Gift,
    title: 'Free, all of it',
    text: 'Every template, effect and export. No account and no watermark.',
  },
  {
    icon: HardDrive,
    title: 'Your pictures stay with you',
    text: 'You design in your browser, and what you add is never uploaded.',
  },
  {
    icon: CodeXml,
    title: 'Open source',
    text: `The code is public under ${LICENSE.name}. Read it, change it, or run your own.`,
  },
  {
    icon: Sprout,
    title: 'No ads, nothing to sell',
    text: 'There is no paid plan behind it. People who like it can be sponsors.',
  },
]

/** The figures of the landing page, side by side. */
const Figures = () => (
  <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-hairline shadow-panel sm:grid-cols-3">
    {inStock.map(({ id, name, figure, label }) => (
      <li key={id} className="bg-panel p-6">
        <span className="sr-only">{label}</span>
        <RollingNumber
          value={figure}
          className="font-medium text-[32px] leading-[1.15] tracking-[-0.05em] sm:text-[40px]"
        />
        <span
          aria-hidden
          className="mt-1 block text-[15px] text-muted-foreground"
        >
          {name}
        </span>
      </li>
    ))}
    <li className="bg-panel">
      <Link
        href="/editor"
        className="flex h-full flex-col justify-end p-6 font-medium text-[15px] transition-colors duration-150 hover:bg-tile"
      >
        <span>
          See them in the editor{' '}
          <ArrowUpRight aria-hidden className="inline size-4 text-faint" />
        </span>
      </Link>
    </li>
  </ul>
)

export default function AboutPage() {
  return (
    <SitePage
      title="A good picture for every link"
      intro="ogimg is a free, open source tool for making the picture people see when a link is shared."
      action={
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="primary" size="lg" asChild>
            <Link href="/editor">Open editor</Link>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <a href={SOCIAL_LINKS.github} target="_blank" rel="noreferrer">
              <CodeXml /> See the code
            </a>
          </Button>
        </div>
      }
    >
      <section
        aria-label="Why it exists"
        className="px-5 pb-16 md:px-10 md:pb-24"
      >
        <Letter />
      </section>
      <Hairline />
      <SiteSection
        title="What it stands for"
        text="The four things it is built around."
      >
        <Points points={values} />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="What is inside"
        text="Counted from the editor itself, so it grows when the editor does."
      >
        <Figures />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Take part"
        text="ogimg gets better with every person who uses it and says something."
      >
        <TakePart />
      </SiteSection>
    </SitePage>
  )
}
