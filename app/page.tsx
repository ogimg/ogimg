import { Closing } from '@/components/landing/closing'
import { Compare } from '@/components/landing/compare'
import { Faq } from '@/components/landing/faq'
import { Features } from '@/components/landing/features'
import { Hero } from '@/components/landing/hero'
import { Playground } from '@/components/landing/playground'
import { Section } from '@/components/landing/sections'
import { Footer } from '@/components/layout/footer'
import { Hairline, PageSection, Rails } from '@/components/layout/hairline'
import { Navbar } from '@/components/layout/navbar'
import { BlurIn } from '@/components/motion/blur-in'
import { InkProvider } from '@/components/theme/ink'
import { templates } from '@/lib/editor/templates'

export default function Home() {
  return (
    <InkProvider>
      <Navbar />
      <main>
        <Hero />
        <Playground />
        <Rails>
          <PageSection
            id="links"
            title="One link in, ten covers out"
            intro="ogimg opens your site, takes its hero, headline and colors, and lays them out in every way that suits them."
          >
            <Section id="links" />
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
            intro="Check the crop and the title in five apps before you publish."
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
