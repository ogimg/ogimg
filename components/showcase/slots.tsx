import type { ReactNode } from 'react'
import { PlusRing } from '@/components/site/plus-ring'
import type { ShowcaseCard } from '@/constants/showcase'
import { cn } from '@/lib/utils'

/** The shape of a link card. Every place on the wall has it. */
const frame =
  'relative block aspect-40/21 w-full overflow-hidden rounded-[20px] bg-panel shadow-panel'

/** The line under a card. */
const caption = 'mt-3.5 flex h-6 items-center justify-between gap-4 px-1'

const outline =
  'outline-2 outline-transparent outline-offset-[3px] transition-[outline-color] duration-150 group-hover:outline-ink'

export const siteName = (url: string) => new URL(url).host.replace(/^www\./, '')

export const CardSlot = ({
  card,
  onOpen,
}: {
  card: ShowcaseCard
  onOpen: () => void
}) => (
  <button
    type="button"
    onClick={onOpen}
    className="group block w-full rounded-[20px] text-left"
  >
    <span className={cn(frame, outline, 'pressable')}>
      {/* biome-ignore lint/performance/noImgElement: a link card is small already, and it is shown as it is. */}
      <img
        src={card.image}
        alt={card.alt}
        width={1200}
        height={630}
        className="size-full object-cover"
      />
    </span>
    <span className={caption}>
      <span className="truncate font-medium text-[15px]">{card.name}</span>
      <span className="truncate text-[14px] text-muted-foreground">
        {siteName(card.url)}
      </span>
    </span>
  </button>
)

/** An empty canvas, the way the editor shows one, for the next card. */
export const OpenSlot = () => (
  <a href="#send" className="group block rounded-[20px]">
    <span className={cn(frame, outline, 'pressable')}>
      <span aria-hidden className="sheet absolute inset-0 opacity-70" />
      {/* The sheet fades out behind the words. */}
      <span className="absolute inset-0 grid place-content-center justify-items-center gap-4 bg-[radial-gradient(closest-side,var(--panel)_52%,transparent)]">
        <PlusRing className="size-12 bg-panel" />
        <span className="text-center">
          <span className="block font-medium text-[17px]">Your card here</span>
          <span className="mt-0.5 block text-[14px] text-muted-foreground">
            1200 × 630, made with ogimg
          </span>
        </span>
      </span>
    </span>
    <span className={caption}>
      <span className="font-medium text-[15px]">Open place</span>
      <span className="text-[14px] text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
        Add yours
      </span>
    </span>
  </a>
)

const Bar = ({ className }: { className: string }) => (
  <span className={cn('block rounded-full bg-tile-strong', className)} />
)

/** Outlines of cards: a mark, a headline and something to look at. */
const outlines: ReactNode[] = [
  <span key="side" className="absolute inset-0 flex">
    <span className="flex flex-1 flex-col p-[7%]">
      <span className="size-[9%] min-h-7 min-w-7 rounded-[30%] bg-tile-strong" />
      <Bar className="mt-auto h-4 w-4/5" />
      <Bar className="mt-3 h-4 w-3/5" />
      <Bar className="mt-5 h-2 w-2/5" />
    </span>
    <span className="mt-[9%] w-[42%] rounded-tl-[18px] bg-tile" />
  </span>,
  <span
    key="middle"
    className="absolute inset-0 flex flex-col items-center justify-center"
  >
    <span className="size-11 rounded-full bg-tile-strong" />
    <Bar className="mt-6 h-4 w-1/2" />
    <Bar className="mt-3 h-4 w-1/3" />
    <Bar className="mt-5 h-2 w-1/5" />
  </span>,
]

/** What the places after that will look like. */
export const EmptySlot = ({ index }: { index: number }) => (
  <div aria-hidden>
    <span className={cn(frame, 'bg-panel/60')}>
      {outlines[index % outlines.length]}
    </span>
    <span className={caption}>
      <Bar className="h-2.5 w-24" />
      <Bar className="h-2.5 w-16" />
    </span>
  </div>
)
