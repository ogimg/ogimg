import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { Fragment } from 'react'
import { Hairline } from '@/components/layout/hairline'
import {
  changelog,
  type Month,
  type Note,
  type Story,
} from '@/constants/changelog'
import { cn } from '@/lib/utils'
import { pictures } from './pictures'

const StoryCard = ({ title, text, picture, link, wide }: Story) => {
  const Picture = pictures[picture]
  return (
    <article
      className={cn(
        'flex flex-col overflow-hidden rounded-[24px] bg-panel shadow-panel',
        wide && 'md:col-span-2',
      )}
    >
      <div
        aria-hidden
        className={cn(
          'relative grid h-64 place-items-center overflow-hidden bg-tile',
          wide && 'md:h-80',
        )}
      >
        <Picture />
      </div>
      <div className="flex flex-1 flex-col items-start p-6">
        <h3 className="font-display font-medium text-[22px] leading-tight tracking-[-0.035em]">
          {title}
        </h3>
        <p className="mt-2 max-w-[58ch] text-pretty text-[15px] text-muted-foreground leading-relaxed">
          {text}
        </p>
        <div className="mt-auto pt-5">
          <Link
            href={link.href}
            className="group inline-flex items-center gap-1 rounded-md font-medium text-[15px]"
          >
            {link.label}
            <ArrowUpRight
              aria-hidden
              className="size-4 text-faint transition-[color,translate] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
            />
          </Link>
        </div>
      </div>
    </article>
  )
}

const NoteLine = ({ icon: Icon, title, text, href }: Note) => (
  <li className="flex gap-3.5">
    <Icon
      aria-hidden
      className="mt-0.5 size-[18px] shrink-0 text-ink"
      strokeWidth={1.75}
    />
    <div className="min-w-0 text-[15px]">
      <h4 className="font-medium leading-snug tracking-[-0.01em]">
        {href ? (
          <Link
            href={href}
            className="underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
          >
            {title}
          </Link>
        ) : (
          title
        )}
      </h4>
      <p className="mt-1 text-pretty text-muted-foreground leading-relaxed">
        {text}
      </p>
    </div>
  </li>
)

/** One month: its name stays beside the stories while they scroll by. */
const MonthSection = ({ id, name, text, stories, notes }: Month) => (
  <section
    id={id}
    aria-labelledby={`${id}-name`}
    className="grid gap-8 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14"
  >
    <div className="self-start lg:sticky lg:top-32">
      <h2
        id={`${id}-name`}
        className="font-display font-medium text-[26px] leading-tight tracking-[-0.04em]"
      >
        <a href={`#${id}`}>{name}</a>
      </h2>
      <p className="mt-2.5 max-w-[42ch] text-[15px] text-muted-foreground leading-relaxed">
        {text}
      </p>
    </div>
    <div className="grid min-w-0 gap-4 md:grid-cols-2">
      {stories.map((story) => (
        <StoryCard key={story.title} {...story} />
      ))}
      {notes.map((group) => (
        <div key={group.name} className="px-1 pt-9 md:col-span-2">
          <h3 className="font-display font-medium text-[19px] tracking-[-0.03em]">
            {group.name}
          </h3>
          <ul className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {group.items.map((note) => (
              <NoteLine key={note.title} {...note} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  </section>
)

export const Changelog = () =>
  changelog.map((month) => (
    <Fragment key={month.id}>
      <Hairline />
      <MonthSection {...month} />
    </Fragment>
  ))
