import { pixelPath } from '@/lib/site/pixels'
import { upiCode } from '@/lib/site/upi-code'
import { cn } from '@/lib/utils'

const heart = [
  '...............',
  '....##...##....',
  '...####.####...',
  '...#########...',
  '...#########...',
  '....#######....',
  '.....#####.....',
  '......###......',
  '.......#.......',
  '...............',
]

/** A steady number for each cell, so every visit draws the same year. */
const level = (x: number, y: number) => (x * 7 + y * 13 + x * y * 3) % 5

/** A year of work on GitHub that happens to be a heart. It lights up in a wave. */
export const HeartPicture = () => (
  // biome-ignore lint/a11y/noSvgWithoutTitle: it is hidden, and the card names it.
  <svg
    aria-hidden
    viewBox={`0 0 ${heart[0].length * 12 - 3} ${heart.length * 12 - 3}`}
    className="h-auto w-[min(177px,84%)]"
  >
    {heart.flatMap((row, y) =>
      [...row].map((cell, x) => (
        <rect
          // biome-ignore lint/suspicious/noArrayIndexKey: a cell is its place.
          key={`${x}-${y}`}
          x={x * 12}
          y={y * 12}
          width={9}
          height={9}
          rx={2.5}
          className={cn(
            'transition-opacity duration-300 ease-out motion-reduce:transition-none',
            cell === '#'
              ? 'fill-ink group-hover/way:opacity-100!'
              : 'fill-foreground',
          )}
          style={{
            opacity:
              cell === '#'
                ? 0.42 + level(x, y) * 0.145
                : level(x, y) === 0
                  ? 0.13
                  : 0.06,
            transitionDelay: `${(x + y) * 16}ms`,
          }}
        />
      )),
    )}
  </svg>
)

/** Lit from the left, like the logo. */
const cup = pixelPath([
  '.###############......',
  '..#.############......',
  '.#.#.##############...',
  '..#.############..##..',
  '.#.#.###########..##..',
  '..#.############..##..',
  '.#.#.###########..##..',
  '..#.###############...',
  '.#.#############......',
  '..#.###########.......',
  '...###########........',
  '......................',
  '##################....',
])
const wisp = pixelPath(['#.', '#.', '.#', '.#', '#.', '#.'])

/** A cup of coffee that steams when it is pointed at. */
export const CupPicture = () => (
  // biome-ignore lint/a11y/noSvgWithoutTitle: it is hidden, and the card names it.
  <svg
    aria-hidden
    viewBox="0 0 22 21"
    shapeRendering="crispEdges"
    className="h-auto w-[min(132px,68%)] translate-x-[4%] fill-ink"
  >
    {[4, 8, 12].map((x, index) => (
      <g key={x} transform={`translate(${x} ${index === 1 ? 0 : 1})`}>
        <path
          d={wisp}
          style={{ animationDelay: `${index * -0.45}s` }}
          className="opacity-45 group-hover/way:animate-[steam_1.3s_steps(4)_infinite] motion-reduce:animate-none"
        />
      </g>
    ))}
    <path d={cup} transform="translate(0 8)" />
  </svg>
)

const code = pixelPath(upiCode.rows)

/**
 * The code to pay with. Its plate is white and its pixels are dark in every
 * theme, with four pixels of air around them, or phones could not read it.
 */
export const CodePicture = () => (
  <span className="block w-[min(180px,92%)] rounded-[16px] bg-white p-[min(16px,8.2%)] shadow-panel">
    <svg
      role="img"
      aria-label="QR code to pay with UPI"
      viewBox={`0 0 ${upiCode.rows.length} ${upiCode.rows.length}`}
      shapeRendering="crispEdges"
      className="h-auto w-full fill-[#2440ff]"
    >
      <title>QR code to pay with UPI</title>
      <path d={code} />
    </svg>
  </span>
)
