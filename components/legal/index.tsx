import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Hairline } from '@/components/layout/hairline'
import { SitePage, SiteSection } from '@/components/site/site-page'
import { SOCIAL_LINKS } from '@/constants/site'
import { Contents } from './contents'

type Point = { icon: LucideIcon; title: string; text: string }
type Part = { id: string; title: string; body: ReactNode }

/** A link inside a sentence. */
export const TextLink = ({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) => (
  <Link
    href={href}
    {...(/^https?:/.test(href) && { target: '_blank', rel: 'noreferrer' })}
    className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
  >
    {children}
  </Link>
)

/** Where questions about these pages go. */
export const WriteToUs = () => {
  const { email } = SOCIAL_LINKS.author
  return <TextLink href={`mailto:${email}`}>{email}</TextLink>
}

const Points = ({ points }: { points: Point[] }) => (
  <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
    {points.map(({ icon: Icon, title, text }) => (
      <li key={title} className="flex gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-[15px] bg-tile">
          <Icon aria-hidden className="size-[22px]" strokeWidth={1.75} />
        </span>
        <div>
          <h3 className="font-medium text-[17px] tracking-[-0.015em]">
            {title}
          </h3>
          <p className="mt-1 text-[15px] text-muted-foreground leading-relaxed">
            {text}
          </p>
        </div>
      </li>
    ))}
  </ul>
)

type LegalPageProps = {
  title: string
  intro: string
  /** The day the words last changed, like 2027-01-02. */
  updated: string
  /** What most people want to know, before the long version. */
  points: Point[]
  parts: Part[]
}

/** A page of rules: the short version first, then every part with its name. */
export const LegalPage = ({
  title,
  intro,
  updated,
  points,
  parts,
}: LegalPageProps) => (
  <SitePage
    title={title}
    intro={intro}
    action={
      <p className="text-[15px] text-muted-foreground">
        Last updated{' '}
        <time dateTime={updated}>
          {new Date(updated).toLocaleDateString('en-GB', {
            dateStyle: 'long',
            timeZone: 'UTC',
          })}
        </time>
      </p>
    }
  >
    <Hairline />
    <SiteSection title="In short">
      <Points points={points} />
    </SiteSection>
    <Hairline />
    <div className="grid gap-14 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-[260px_minmax(0,1fr)]">
      <Contents parts={parts.map(({ id, title }) => ({ id, title }))} />
      <div className="grid max-w-[68ch] gap-12">
        {parts.map(({ id, title, body }) => (
          <section key={id} id={id} className="scroll-mt-4">
            <h2 className="font-display font-medium text-[26px] leading-tight tracking-[-0.04em]">
              {title}
            </h2>
            <div className="mt-4 grid gap-4 text-[16px] text-muted-foreground leading-[1.7] [&_li]:pl-1.5 [&_strong]:font-medium [&_strong]:text-foreground [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2.5 [&_ul]:pl-5 [&_ul]:marker:text-faint">
              {body}
            </div>
          </section>
        ))}
      </div>
    </div>
  </SitePage>
)
