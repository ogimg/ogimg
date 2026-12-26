import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { SOCIAL_LINKS } from '@/constants/site'

const questions = [
  {
    question: 'What is an Open Graph image?',
    answer:
      'It is the picture people see when your link is shared in a post, a chat or a document. Without one, most apps show a plain line of text.',
  },
  {
    question: 'Is ogimg really free?',
    answer:
      'Yes. Every template, effect and export is free, with no account and no watermark. The code is open source under the Apache 2.0 license, so you can also run it yourself.',
  },
  {
    question: 'Can I start from my own website?',
    answer:
      'Yes. Paste its address on this page or in the editor. ogimg takes a picture of the top of the page, reads its headline and colors, and lays them out in several looks. Want another part? Open the whole page, scroll it and press the section you like. If the site already has a share image, you can start from that one too.',
  },
  {
    question: 'Can I change the fonts?',
    answer:
      'Yes. There are 38 open source typefaces, from quiet sans-serifs to handwriting, and pairs that set the whole design in one press. They are part of the app, so nothing loads from another site.',
  },
  {
    question: 'What size should I use?',
    answer:
      'Start with 1200 × 630, the default canvas. There are also presets for X headers, GitHub, square posts, portraits, stories and wide images, and your layers move with you when you switch.',
  },
  {
    question: 'Where are my designs and images stored?',
    answer:
      'In this browser. Pictures you add are never uploaded. If you start from a link, our server opens that page to take its picture, and may keep a copy for an hour. Clearing your site data removes your designs, so export anything you want to keep.',
  },
  {
    question: 'How do I add the image to my site?',
    answer:
      'Export it, upload the file to your site, then open Preview in the editor. Enter the address of the image and copy the finished tags for HTML or Next.js.',
  },
  {
    question: 'Can I use the images commercially?',
    answer:
      'Yes. What you make is yours, for personal or paid work, and no credit is needed.',
  },
]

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
