import Link from 'next/link'
import type { ReactNode } from 'react'
import { Hairline } from '@/components/layout/hairline'
import { type Sponsor, sponsors } from '@/constants/sponsors'
import { cn } from '@/lib/utils'
import {
  EmptyLogoSlot,
  EmptyMainSlot,
  LogoSlot,
  MainSlot,
  OpenLogoSlot,
  OpenMainSlot,
} from './slots'

type Kind = {
  Taken: (sponsor: Sponsor) => ReactNode
  Open: () => ReactNode
  Empty: (props: { index: number }) => ReactNode
}
const large: Kind = {
  Taken: MainSlot,
  Open: OpenMainSlot,
  Empty: EmptyMainSlot,
}
const small: Kind = {
  Taken: LogoSlot,
  Open: OpenLogoSlot,
  Empty: EmptyLogoSlot,
}

type SlotsProps = {
  kind: Kind
  list: Sponsor[]
  /** Rows are always full, and there is always one slot to take. */
  columns: number
  rows?: number
  className?: string
  emptyClassName?: string
}

/** Sponsors first, then the slot to take, then what the rest will look like. */
function Slots({
  kind,
  list,
  columns,
  rows = 1,
  className,
  emptyClassName,
}: SlotsProps) {
  const { Taken, Open, Empty } = kind
  const count = Math.max(rows, Math.ceil((list.length + 1) / columns)) * columns
  const empty = Array.from(
    { length: count - list.length - 1 },
    (_, index) => list.length + index,
  )
  return (
    <>
      {list.map((sponsor) => (
        <li key={sponsor.url} className={className}>
          <Taken {...sponsor} />
        </li>
      ))}
      <li className={className}>
        <Open />
      </li>
      {empty.map((index) => (
        <li key={index} aria-hidden className={cn(className, emptyClassName)}>
          <Empty index={index} />
        </li>
      ))}
    </>
  )
}

/** Hairlines between cells: the list shows through the gaps. */
const ruled = 'grid gap-px bg-hairline'

/** Every sponsor, the large places first. */
export function SponsorWall() {
  const cell = 'bg-panel'
  return (
    <div className="overflow-hidden rounded-[22px] bg-panel shadow-panel">
      <ul className={cn(ruled, 'sm:grid-cols-2')}>
        <Slots
          kind={large}
          list={sponsors.filter(({ main }) => main)}
          columns={2}
          className={cell}
          emptyClassName="max-sm:hidden"
        />
      </ul>
      <ul
        className={cn(
          ruled,
          'grid-cols-2 border-hairline border-t sm:grid-cols-3',
        )}
      >
        <Slots
          kind={small}
          list={sponsors.filter(({ main }) => !main)}
          columns={6}
          className={cell}
        />
      </ul>
    </div>
  )
}

/** One row of logos between the rails of the landing page. */
export function SponsorStrip() {
  const cell = 'bg-background'
  const list = [...sponsors].sort((a, b) => Number(!!b.main) - Number(!!a.main))
  return (
    <section aria-labelledby="sponsors">
      <Hairline />
      <div className="grid gap-px bg-hairline lg:grid-cols-[1fr_4fr]">
        <div className="grid content-center justify-items-start gap-0.5 bg-background px-6 py-6 max-lg:justify-items-center lg:pl-10">
          <h2 id="sponsors" className="font-medium text-[15px]">
            Sponsors
          </h2>
          <Link
            href="/sponsors"
            className="text-[14px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Help keep ogimg free
          </Link>
        </div>
        <ul className={cn(ruled, 'grid-cols-2 md:grid-cols-4')}>
          <Slots kind={small} list={list} columns={4} className={cell} />
        </ul>
      </div>
    </section>
  )
}
