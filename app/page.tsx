import { ArrowUpRight, Github } from 'lucide-react'
import Link from 'next/link'
import { Brand } from '@/components/brand'
import { Showcase } from '@/components/landing/showcase'
import { TemplateGallery } from '@/components/landing/templates'
import { Preferences } from '@/components/theme/preferences'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { SPONSORS_LINKS } from '@/constants/constant'
import { SOCIAL_LINKS } from '@/constants/site'
import styles from './home.module.css'

const questions = [
  [
    'What is an Open Graph image?',
    'It’s the image people see when they share your link. You can preview how your card will look on X, LinkedIn, and Slack right in the editor.',
  ],
  [
    'Is ogimg free?',
    'Yes. All templates and exports are free, with no account or watermark. You can also run the open-source app yourself.',
  ],
  [
    'What size should I use?',
    'Start with 1200 × 630 pixels for a website or article. The editor also has presets for square posts, portraits, banners, and widescreen images.',
  ],
  [
    'Where are my designs saved?',
    'The editor keeps your latest draft in this browser, including uploaded images. Export a copy before clearing site data or switching devices.',
  ],
  [
    'How do I add the image to my site?',
    'Export a PNG, JPEG, or WebP and upload it to your website. In Preview, enter the public image URL, copy the og:image tag, and paste it into the head of your page.',
  ],
]

export default function Home() {
  return (
    <>
      <header className={styles.header}>
        <nav className={styles.nav} aria-label="Main">
          <Brand />
          <div className={styles.links}>
            <a href="#templates">Templates</a>
            <a href="#faq">FAQ</a>
            <a href={SOCIAL_LINKS.github} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight size={14} />
            </a>
          </div>
          <div className={styles.right}>
            <Preferences />
            <div className={styles.divider} />
            <Link href="/editor" className="action primary">
              Open editor <ArrowUpRight size={16} />
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <Showcase />
        <section id="templates" className={styles.section}>
          <h2>Start with a template</h2>
          <TemplateGallery />
        </section>
        <section id="faq" className={styles.faq}>
          <h2>Questions & answers</h2>
          <Accordion type="single" collapsible>
            {questions.map(([question, answer]) => (
              <AccordionItem key={question} value={question}>
                <AccordionTrigger className="py-5 text-base font-medium hover:no-underline">
                  {question}
                </AccordionTrigger>
                <AccordionContent className="max-w-xl pb-6 text-base leading-relaxed text-muted-foreground">
                  {answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </main>
      <footer className={styles.footer}>
        <Brand />
        <span>
          Built by <a href="https://megh.me">Megh</a>
        </span>
        <a href={SPONSORS_LINKS.github}>Sponsor</a>
        <a href={SOCIAL_LINKS.github}>
          <Github size={16} /> GitHub
        </a>
      </footer>
    </>
  )
}
