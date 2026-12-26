import { Closing } from '@/components/landing/closing'
import { Faq } from '@/components/landing/faq'
import { Features } from '@/components/landing/features'
import { Hero } from '@/components/landing/hero'
import { InkProvider } from '@/components/landing/ink'
import { Places } from '@/components/landing/places'
import { Playground } from '@/components/landing/playground'
import { TemplateGallery } from '@/components/landing/template-gallery'
import { Footer } from '@/components/layout/footer'
import { Hairline, PageSection, Rails } from '@/components/layout/hairline'
import { Navbar } from '@/components/layout/navbar'
import { BlurIn } from '@/components/motion/blur-in'

export default function Home() {
  return (
    <InkProvider>
      <Navbar />
      <main>
        <Hero />
        <Rails>
          <Playground />
          <PageSection
            title="See it where it lands"
            intro="Check the crop and the title in five apps before you publish."
          >
            <BlurIn>
              <Places />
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
            intro="Twelve editable designs. Every word, shape and dot can change."
          >
            <BlurIn>
              <TemplateGallery />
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
