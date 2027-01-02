'use client'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export type Question = { question: string; answer: string }

/** Questions that open one at a time. */
export const QuestionList = ({ questions }: { questions: Question[] }) => (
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
)
