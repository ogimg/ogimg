import { Closing } from '@/components/landing/closing'
import { Compare } from '@/components/landing/compare'
import { Faq } from '@/components/landing/faq'
import { Features } from '@/components/landing/features'
import { Hero } from '@/components/landing/hero'
import { Playground } from '@/components/landing/playground'
import { Section } from '@/components/landing/sections'
import { Stock } from '@/components/landing/stock'
import { Footer } from '@/components/layout/footer'
import { Hairline, PageSection, Rails } from '@/components/layout/hairline'
import { Navbar } from '@/components/layout/navbar'
import { BlurIn } from '@/components/motion/blur-in'
import { StarButton } from '@/components/site/star-button'
import { SponsorStrip } from '@/components/sponsors'
import { InkProvider } from '@/components/theme/ink'
import { templates } from '@/lib/editor/templates'

export default function Home() {
  return (
    <InkProvider>
      <Navbar />
      <main>
        <Hero star={<StarButton quiet />} />
        <Playground />
        <Rails rising>
          <SponsorStrip />
          <PageSection
            id="covers"
            title="Twenty links, twenty covers"
            intro="All made in ogimg, from nothing but type, shapes, light and glass. Press the front one to open it and make it yours."
          >
            <Section id="covers" />
          </PageSection>
          <PageSection
            title="Which one would you open?"
            intro="Same message, same link. Only the cover is different."
          >
            <BlurIn>
              <Compare />
            </BlurIn>
          </PageSection>
          <PageSection
            title="See it where it lands"
            intro="Check the crop and the title in seven apps before you publish."
          >
            <BlurIn>
              <Section id="places" />
            </BlurIn>
          </PageSection>
          <PageSection
            id="features"
            className="pb-0 md:pb-0"
            title="A small studio in a tab"
            intro="These are the real tools, running live. Try them here."
          >
            <Features />
          </PageSection>
          <PageSection
            id="templates"
            title="Start from something good"
            intro={`${templates.length} editable designs. Every word, shape and dot can change.`}
          >
            <BlurIn>
              <Section id="templates" />
            </BlurIn>
          </PageSection>
          <PageSection
            id="stock"
            className="pb-0 md:pb-0"
            title="There is plenty to work with"
            intro="All of it is free, and every piece opens in the editor."
          >
            <Stock />
          </PageSection>
          <PageSection id="faq" title="Good to know">
            <Faq />
          </PageSection>
          <Hairline />
          <Closing />
        </Rails>
      </main>
      <Footer />
    </InkProvider>
  )
}
