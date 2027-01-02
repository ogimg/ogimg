import { Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { RollingNumber } from '@/components/motion/rolling-number'
import { WhenNear } from '@/components/motion/when-near'
import { Button } from '@/components/ui/button'
import { SOCIAL_LINKS } from '@/constants/site'
import { fontIds } from '@/lib/editor/fonts'
import { galleryIds } from '@/lib/editor/gallery'
import { logoCount } from '@/lib/editor/more-logos'
import { parts } from '@/lib/editor/parts'
import { templates } from '@/lib/editor/templates'
import { wallpaperIds } from '@/lib/editor/wallpapers'
import { Strip, type StripId } from './strips'

/** Counted from the lists the editor uses, so they are always true. */
const shelves: { id: StripId; count: number; more?: true; name: string }[] = [
  { id: 'templates', count: templates.length, name: 'Templates' },
  { id: 'components', count: parts.length, name: 'Components' },
  {
    id: 'wallpapers',
    count: wallpaperIds.length + galleryIds.length,
    name: 'Wallpapers',
  },
  { id: 'logos', count: logoCount, more: true, name: 'Logos' },
  { id: 'fonts', count: fontIds.length, name: 'Fonts' },
]

function Shelf({
  figure,
  children,
}: {
  figure: ReactNode
  children: ReactNode
}) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)] items-center border-hairline border-t max-md:gap-6 max-md:py-8 md:h-[168px] md:grid-cols-[330px_minmax(0,1fr)] lg:grid-cols-[392px_minmax(0,1fr)]">
      <div className="flex items-baseline gap-3.5 px-6 md:px-10">{figure}</div>
      {children}
    </li>
  )
}

/** What is in the box: how many there are, next to some of them. */
export function Stock() {
  return (
    <ul>
      {shelves.map(({ id, count, more, name }, index) => (
        <Shelf
          key={id}
          figure={
            <>
              <span className="sr-only">{`${more ? 'More than ' : ''}${count.toLocaleString('en')} ${name.toLowerCase()}`}</span>
              <RollingNumber
                value={`${count.toLocaleString('en')}${more ? '+' : ''}`}
                className="font-medium text-[64px] leading-[1.2] tracking-[-0.06em] lg:text-[80px]"
              />
              <span aria-hidden className="text-[17px] text-muted-foreground">
                {name}
              </span>
            </>
          }
        >
          <WhenNear className="min-h-[104px]">
            <Strip id={id} back={index % 2 === 1} />
          </WhenNear>
        </Shelf>
      ))}
      <Shelf
        figure={
          <>
            <Plus
              aria-hidden
              strokeWidth={1.75}
              className="size-12 self-center text-ink lg:size-14"
            />
            <span className="self-center font-medium text-[17px]">
              More on the way
            </span>
          </>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5 px-6 md:pr-10 md:pl-0">
          <p className="max-w-[400px] text-[17px] text-muted-foreground leading-relaxed">
            New ones keep coming. If yours is missing, say what you need and it
            may be next.
          </p>
          <Button asChild variant="secondary">
            <a
              href={SOCIAL_LINKS.githubIssues}
              target="_blank"
              rel="noreferrer"
            >
              Ask for one
            </a>
          </Button>
        </div>
      </Shelf>
    </ul>
  )
}
