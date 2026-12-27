import { ArrowUpRight, Heart, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SPONSORS_LINKS } from '@/constants/constant'
import type { Sponsor } from '@/constants/sponsors'
import { cn } from '@/lib/utils'

const outside = { target: '_blank', rel: 'noreferrer' }

/** Stand-ins for logos. Plain shapes, so nobody takes them for a company. */
const shapes = [
  'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20Z',
  'M12 2.5 22.5 21h-21Z',
  'M3 3h8v8H3Zm10 0h8v8h-8ZM3 13h8v8H3Zm10 0h8v8h-8Z',
  'M12 1.5 22.5 12 12 22.5 1.5 12Z',
  'M2 12a10 10 0 0 1 20 0Zm0 1.5h20a10 10 0 0 1-20 0Z',
  'M3 3h18v5H3Zm0 6.5h12v5H3ZM3 16h18v5H3Z',
]
const widths = ['w-16', 'w-20', 'w-14', 'w-[72px]', 'w-[60px]', 'w-[76px]']

const Shape = ({ index, className }: { index: number; className: string }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={cn('fill-tile-strong', className)}
  >
    <path d={shapes[index % shapes.length]} />
  </svg>
)

const Bar = ({ className }: { className: string }) => (
  <span className={cn('block rounded-full bg-tile-strong', className)} />
)

const Mark = ({ name, logo, large }: Sponsor & { large?: boolean }) =>
  logo ? (
    // biome-ignore lint/performance/noImgElement: a small SVG needs no resizing.
    <img
      src={logo}
      alt={name}
      className={cn('w-auto max-w-[70%]', large ? 'h-9 self-start' : 'h-7')}
    />
  ) : (
    <span
      className={cn(
        'font-display font-medium tracking-[-0.04em]',
        large ? 'text-[26px] leading-9' : 'text-xl',
      )}
    >
      {name}
    </span>
  )

const PlusRing = ({ className }: { className: string }) => (
  <span
    aria-hidden
    className={cn(
      'grid shrink-0 place-items-center rounded-full border border-faint border-dashed text-muted-foreground transition-[border-color,color,rotate] duration-300 ease-out group-hover:rotate-90 group-hover:border-foreground group-hover:text-foreground',
      className,
    )}
  >
    <Plus className="size-1/2" strokeWidth={1.75} />
  </span>
)

const logoCell =
  'group flex h-28 items-center justify-center gap-2.5 whitespace-nowrap px-3 transition-colors duration-150'

/** One logo in the middle of its cell. */
export const LogoSlot = (sponsor: Sponsor) => (
  <a
    href={sponsor.url}
    target="_blank"
    rel="noreferrer sponsored"
    title={sponsor.note}
    className={cn(logoCell, 'hover:bg-tile')}
  >
    <Mark {...sponsor} />
  </a>
)

export const OpenLogoSlot = () => (
  <a
    href={SPONSORS_LINKS.github}
    {...outside}
    className={cn(
      logoCell,
      'font-medium text-[15px] text-muted-foreground hover:bg-tile hover:text-foreground',
    )}
  >
    <PlusRing className="size-7" /> Your logo here
  </a>
)

export const EmptyLogoSlot = ({ index }: { index: number }) => (
  <span aria-hidden className={logoCell}>
    <Shape index={index} className="size-6" />
    <Bar className={cn('h-3', widths[index % widths.length])} />
  </span>
)

const mainCell = 'group flex h-full min-h-60 flex-col p-6'

/** A large place: the logo, the name and what they make. */
export const MainSlot = (sponsor: Sponsor) => (
  <a
    href={sponsor.url}
    target="_blank"
    rel="noreferrer sponsored"
    className={cn(mainCell, 'transition-colors duration-150 hover:bg-tile')}
  >
    <Mark {...sponsor} large />
    <span className="mt-auto flex items-center gap-1.5 font-medium text-[17px]">
      {sponsor.name}
      <ArrowUpRight
        aria-hidden
        className="size-4 text-faint transition-colors group-hover:text-foreground"
      />
    </span>
    <span className="mt-1 text-[15px] text-muted-foreground leading-relaxed">
      {sponsor.note}
    </span>
  </a>
)

export const OpenMainSlot = () => (
  <div className={mainCell}>
    <div className="flex items-center gap-3">
      <PlusRing className="size-10" />
      <div>
        <h3 className="font-medium text-[17px] leading-tight">
          Your product here
        </h3>
        <p className="text-[14px] text-muted-foreground">Open slot</p>
      </div>
    </div>
    <p className="mt-4 mb-6 text-[15px] text-muted-foreground leading-relaxed">
      Your logo, your name and a line about what you make. Here, and on the
      homepage.
    </p>
    <Button variant="secondary" asChild className="mt-auto w-full">
      <a href={SPONSORS_LINKS.github} {...outside}>
        <Heart /> Become a sponsor
      </a>
    </Button>
  </div>
)

export const EmptyMainSlot = ({ index }: { index: number }) => (
  <div aria-hidden className={mainCell}>
    <Shape index={index} className="-ml-[3px] size-10" />
    <Bar className="mt-auto h-4 w-28" />
    <Bar className="mt-4 h-2.5 w-full" />
    <Bar className="mt-2.5 h-2.5 w-3/5" />
  </div>
)
