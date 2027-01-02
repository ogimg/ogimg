import { Download } from 'lucide-react'
import type { Metadata } from 'next'
import { Inks, Neutrals } from '@/components/brand-guide/colors'
import { Drawing, RoomAndSizes } from '@/components/brand-guide/drawing'
import { LogoViewer } from '@/components/brand-guide/logo-viewer'
import { Badges, LinkCard, Words } from '@/components/brand-guide/ready-made'
import { Rules } from '@/components/brand-guide/rules'
import { Typefaces } from '@/components/brand-guide/typefaces'
import { Hairline } from '@/components/layout/hairline'
import { SitePage, SiteSection } from '@/components/site/site-page'
import { Button } from '@/components/ui/button'
import { BRAND_KIT } from '@/constants/brand'
import { LICENSE } from '@/constants/site'

export const metadata: Metadata = {
  title: 'Brand – ogimg',
  description:
    'The ogimg logo, colors, type, link card and badge, with files to download and how to use them.',
  alternates: { canonical: '/brand' },
}

export default function BrandPage() {
  return (
    <SitePage
      title="An O, printed in pixels"
      intro="Twelve pixels wide, with light on one side, printed the same way as our clouds. Here are the files, and how to use them."
      action={
        <Button variant="primary" size="lg" asChild>
          <a href={BRAND_KIT} download>
            <Download /> Download everything
          </a>
        </Button>
      }
    >
      <section aria-label="Logo" className="px-5 pb-14 md:px-10 md:pb-20">
        <LogoViewer />
      </section>
      <Hairline />
      <SiteSection
        wide
        title="How it is drawn"
        text="ogimg prints pictures, so its logo is a print too. Move over the logo anywhere on this site, and the missing squares fill in."
      >
        <Drawing />
      </SiteSection>
      <Hairline />
      <SiteSection
        wide
        title="Space and size"
        text="Give it room, and keep its squares whole."
      >
        <RoomAndSizes />
      </SiteSection>
      <Hairline />
      <SiteSection
        wide
        title="Color"
        text="One ink at a time, for what is printed and what is selected, on black, white and grey. The first value is for light paper, the second for dark. Press an ink, and this page is printed again."
      >
        <div className="grid gap-4">
          <Inks />
          <Neutrals />
        </div>
      </SiteSection>
      <Hairline />
      <SiteSection
        wide
        title="Type"
        text="Three open source typefaces, free for you to use as well."
      >
        <Typefaces />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Link card"
        text="Our own Open Graph image. Use it when you write about ogimg and need a picture."
      >
        <LinkCard />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Badge"
        text="Made something with ogimg? You never have to say so, but this looks nice in a README."
      >
        <Badges />
      </SiteSection>
      <Hairline />
      <SiteSection title="Words" text="For a post, a list or an article.">
        <Words />
      </SiteSection>
      <Hairline />
      <SiteSection
        wide
        title="Using it"
        text={`The code is open source under ${LICENSE.name}, but that license does not cover the name and the logo. Please do not use them as your own, or suggest that ogimg stands behind your product.`}
      >
        <Rules />
      </SiteSection>
    </SitePage>
  )
}
