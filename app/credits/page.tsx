import { FileText, MessageSquarePlus } from 'lucide-react'
import type { Metadata } from 'next'
import { CreditList, FontCredits } from '@/components/credits'
import { Hairline } from '@/components/layout/hairline'
import { SitePage, SiteSection } from '@/components/site/site-page'
import { Button } from '@/components/ui/button'
import {
  aiCredits,
  artCredits,
  codeCredits,
  cutoutCredits,
} from '@/constants/credits'
import { NOTICES_URL, SOCIAL_LINKS } from '@/constants/site'

export const metadata: Metadata = {
  title: 'Credits – ogimg',
  description:
    'The people and open source projects ogimg is built on: logos, icons, fonts, shaders and code, each with its license.',
  alternates: { canonical: '/credits' },
}

export default function CreditsPage() {
  return (
    <SitePage
      title="Built on good work"
      intro="A lot of ogimg exists because other people shared what they made. Here is who they are, what we use, and the license it comes with."
    >
      <Hairline />
      <SiteSection
        title="Logos and icons"
        text="The logos themselves belong to their owners. Having one here does not mean that its owner supports ogimg."
      >
        <CreditList credits={artCredits} />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Background removal"
        text="The two parts that work together behind that button."
      >
        <CreditList credits={cutoutCredits} />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Typefaces"
        text="Free to use in anything you make. Almost all of them come under the SIL Open Font License."
      >
        <FontCredits />
      </SiteSection>
      <Hairline />
      <SiteSection title="Made with AI" text="Tools that helped make ogimg.">
        <CreditList credits={aiCredits} />
      </SiteSection>
      <Hairline />
      <SiteSection title="Under the hood" text="What the site is written with.">
        <CreditList credits={codeCredits} />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Someone missing?"
        text="If your work is here without your name, or you want it changed or removed, tell us and we will."
      >
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" size="lg" asChild>
            <a
              href={SOCIAL_LINKS.githubIssues}
              target="_blank"
              rel="noreferrer"
            >
              <MessageSquarePlus /> Tell us
            </a>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <a href={NOTICES_URL} target="_blank" rel="noreferrer">
              <FileText /> Full license texts
            </a>
          </Button>
        </div>
      </SiteSection>
    </SitePage>
  )
}
