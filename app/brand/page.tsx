import { Check, Download, X } from 'lucide-react'
import type { Metadata } from 'next'
import { Hairline } from '@/components/layout/hairline'
import { InkSwatches } from '@/components/site/ink-swatches'
import { AppIconTile, LogoTiles } from '@/components/site/logo-tiles'
import { SitePage, SiteSection } from '@/components/site/site-page'
import { Button } from '@/components/ui/button'
import { LICENSE } from '@/constants/site'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Brand – ogimg',
  description: 'The ogimg logo, colors and type, with files to download.',
  alternates: { canonical: '/brand' },
}

const faces = [
  {
    name: 'Host Grotesk',
    use: 'Headlines and the wordmark',
    className: 'font-display font-medium tracking-[-0.05em]',
  },
  {
    name: 'Geist',
    use: 'Everything you read and press',
    className: 'font-sans font-medium tracking-[-0.045em]',
  },
  {
    name: 'Geist Mono',
    use: 'Code, sizes and addresses',
    className: 'font-mono tracking-[-0.06em]',
  },
]

const rules = {
  yes: [
    'Use the logo to link to ogimg or to write about it.',
    'Leave space around it, at least half the width of the symbol.',
    'Pick the version that stands out from what is behind it.',
  ],
  no: [
    'Redraw, stretch, rotate or recolor it.',
    'Set it on a busy picture where it is hard to read.',
    'Use it as your own logo, or suggest that ogimg stands behind your product.',
  ],
}

const RuleList = ({ kind }: { kind: keyof typeof rules }) => {
  const Icon = kind === 'yes' ? Check : X
  return (
    <ul className="grid content-start gap-3 rounded-[22px] bg-panel p-6 shadow-panel">
      {rules[kind].map((rule) => (
        <li key={rule} className="flex gap-3 text-[15px] leading-relaxed">
          <span
            className={cn(
              'mt-1 grid size-4.5 shrink-0 place-items-center rounded-full',
              kind === 'yes'
                ? 'bg-foreground text-background'
                : 'bg-tile-strong text-muted-foreground',
            )}
          >
            <Icon aria-hidden className="size-2.5" strokeWidth={3.5} />
          </span>
          {rule}
        </li>
      ))}
    </ul>
  )
}

export default function BrandPage() {
  return (
    <SitePage
      title="An O, printed in pixels"
      intro="Twelve pixels wide, with light on one side, printed the same way as our clouds. Here are the files, and how to use them."
      action={
        <Button variant="primary" size="lg" asChild>
          <a href="/brand/ogimg-brand.zip" download>
            <Download /> Download everything
          </a>
        </Button>
      }
    >
      <Hairline />
      <SiteSection
        title="Symbol"
        text="For small places: an avatar, a favicon, a button."
      >
        <LogoTiles file="symbol" />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Logo"
        text="Symbol and name together. Use this one when there is room."
      >
        <LogoTiles file="lockup" />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Wordmark"
        text="Always lowercase, also at the start of a sentence."
      >
        <LogoTiles file="wordmark" />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="App icon"
        text="For places that ask for a filled square: a phone, a store, a profile."
      >
        <AppIconTile />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Inks"
        text="The interface is black and white. Ink is for what is printed and what is selected. Each has a version for light paper and one for dark."
      >
        <InkSwatches />
      </SiteSection>
      <Hairline />
      <SiteSection title="Type" text="Three open source typefaces.">
        <ul className="divide-y divide-hairline overflow-hidden rounded-[22px] bg-panel shadow-panel">
          {faces.map(({ name, use, className }) => (
            <li
              key={name}
              className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-6 py-6"
            >
              <span
                className={cn(
                  'text-[clamp(30px,4.4vw,48px)] leading-tight',
                  className,
                )}
              >
                {name}
              </span>
              <span className="text-[14px] text-muted-foreground">{use}</span>
            </li>
          ))}
        </ul>
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Using it"
        text={`The code is open source under ${LICENSE.name}. That license does not cover the name and the logo.`}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <RuleList kind="yes" />
          <RuleList kind="no" />
        </div>
      </SiteSection>
    </SitePage>
  )
}
