import { pixelPath } from '@/lib/site/pixels'
import { cn } from '@/lib/utils'

/** A picture in the pixels of the logo, with the same light on its left side. */
const picture = [
  '..........................',
  '...................###....',
  '..................#####...',
  '..................#####...',
  '.........#........#####...',
  '........###........###....',
  '.......#.###..............',
  '......#.#####.....#.......',
  '.....#.#.#####...###......',
  '....#.#.#######.#.###.....',
  '...#.#.#########.#####....',
  '..#.#.###########.#####...',
  '.#.#.#############.#####..',
]

const pixels = pixelPath(picture)

const sheet =
  'absolute inset-0 rounded-[15px] transition-transform duration-420 ease-spring motion-reduce:transition-none'

/** Three covers that wait to be made. They spread when their card is pointed at. */
export const CoverStack = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn('relative block h-[74px] w-[140px]', className)}
  >
    <span
      className={cn(
        sheet,
        '-rotate-9 -translate-x-6 group-hover/stack:-rotate-13 group-hover/stack:-translate-x-9 translate-y-3 group-hover/stack:translate-y-4 bg-[color-mix(in_oklab,var(--ink)_26%,var(--panel))] shadow-panel',
      )}
    />
    <span
      className={cn(
        sheet,
        'translate-x-6 translate-y-3 group-hover/stack:translate-y-4 rotate-9 bg-[color-mix(in_oklab,var(--ink)_48%,var(--panel))] shadow-panel group-hover/stack:translate-x-9 group-hover/stack:rotate-13',
      )}
    />
    <span
      className={cn(
        sheet,
        'grid items-end justify-center overflow-hidden bg-panel shadow-float group-hover/stack:-translate-y-1 dark:bg-tile-strong',
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 26 13"
        shapeRendering="crispEdges"
        className="h-[65px] w-[130px] fill-ink"
      >
        <title>A picture</title>
        <path d={pixels} />
      </svg>
    </span>
  </span>
)
