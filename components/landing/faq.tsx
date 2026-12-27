import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { questions } from '@/constants/faq'
import { SOCIAL_LINKS } from '@/constants/site'

export function Faq() {
  return (
    <div className="mx-auto max-w-2xl px-6">
      <Accordion type="single" collapsible>
        {questions.map(({ question, answer }) => (
          <AccordionItem key={question} value={question}>
            <AccordionTrigger className="py-5.5 font-medium text-[17px] tracking-[-0.02em]">
              {question}
            </AccordionTrigger>
            <AccordionContent className="max-w-[58ch] pb-6 text-[15px] text-muted-foreground leading-relaxed">
              {answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="mt-10 text-center text-muted-foreground text-sm">
        Something else?{' '}
        <a
          href={SOCIAL_LINKS.githubIssues}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          Ask on GitHub
        </a>
      </p>
    </div>
  )
}
