import { Check, PencilRuler, Plus } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Hairline } from '@/components/layout/hairline'
import { Showcase } from '@/components/showcase'
import { Steps } from '@/components/showcase/steps'
import { NoteCard } from '@/components/site/note-card'
import { QuestionList } from '@/components/site/question-list'
import { SitePage, SiteSection } from '@/components/site/site-page'
import { Button } from '@/components/ui/button'
import {
  showcaseQuestions,
  showcaseTerms,
  showcaseTopics,
} from '@/constants/showcase'

export const metadata: Metadata = {
  title: 'Showcase – ogimg',
  description:
    'Link cards that people made with ogimg, and the sites they belong to.',
  alternates: { canonical: '/showcase' },
}

const Terms = () => (
  <div className="grid gap-4 md:grid-cols-2">
    {showcaseTerms.map(({ title, points }) => (
      <div key={title} className="rounded-[22px] bg-panel p-6 shadow-panel">
        <h3 className="font-medium text-[17px]">{title}</h3>
        <ul className="mt-4 grid gap-3">
          {points.map((point) => (
            <li key={point} className="flex gap-3 text-[15px] leading-relaxed">
              <Check aria-hidden className="mt-1 size-4 shrink-0 text-ink" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    ))}
  </div>
)

export default function ShowcasePage() {
  return (
    <SitePage
      title="Made with ogimg"
      intro="Link cards that people designed here and put on their own sites. Open one to see it large, or send us yours."
      action={
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="primary" size="lg" asChild>
            <a href="#send">
              <Plus /> Add yours
            </a>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <Link href="/editor">
              <PencilRuler /> Make one
            </Link>
          </Button>
        </div>
      }
    >
      <section
        aria-label="Featured cards"
        className="px-5 pb-16 md:px-10 md:pb-24"
      >
        <Showcase />
      </section>
      <Hairline />
      <SiteSection
        wide
        title="How it works"
        text="From an empty canvas to a place on this page, in four steps."
      >
        <Steps />
      </SiteSection>
      <Hairline />
      <SiteSection
        title="Good to know"
        text="Any site is welcome: a blog, a side project, a shop or a company."
      >
        <Terms />
      </SiteSection>
      <Hairline />
      <SiteSection
        id="send"
        title="Send your card"
        text="Fill in the three gaps and pick how to send it. The button copies the note as well, so on X you only have to paste it."
      >
        <NoteCard
          topics={showcaseTopics}
          legend="What we may do with your card"
          by={['github', 'x', 'email']}
        />
      </SiteSection>
      <Hairline />
      <SiteSection title="Questions">
        <div className="-my-5.5">
          <QuestionList questions={showcaseQuestions} />
        </div>
      </SiteSection>
    </SitePage>
  )
}
