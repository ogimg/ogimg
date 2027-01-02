import { dots, shades } from '@/lib/site/dots'
import { mark } from '@/lib/site/mark'
import { cn } from '@/lib/utils'

/** How much of the palest pixel is printed: every other dot. */
const light = 8

/** The pixels of the O by shade: pale where the light falls, solid opposite. */
const parts = Array.from({ length: shades + 1 }, (_, shade) =>
  mark.pixels
    .flatMap((row, y) =>
      [...row].map((kind, x) => {
        const far = (x + y) / (mark.grid * 2 - 2)
        const tone = Math.min(shades, Math.round(light + far * 11))
        return kind === '#' && tone === shade ? `M${x} ${y}h1v1h-1z` : ''
      }),
    )
    .join(''),
)

/**
 * The O the way it is printed large: one color, and its light made of dots.
 * Each pixel is four dots wide, so it is sharpest at 48, 96, 144 and so on.
 * When it is very large, `fine` prints three times as many dots.
 */
export const PrintedMark = ({
  fine,
  className,
}: {
  fine?: boolean
  className?: string
}) => (
  <svg
    viewBox={`0 0 ${mark.grid} ${mark.grid}`}
    aria-hidden="true"
    shapeRendering="crispEdges"
    className={cn('fill-ink', className)}
  >
    {parts.map(
      (path, shade) =>
        path && (
          // biome-ignore lint/suspicious/noArrayIndexKey: the shade is its name.
          <g key={shade}>
            <pattern
              id={`print-${fine ? 'fine-' : ''}${shade}`}
              width={fine ? 1 / 3 : 1}
              height={fine ? 1 / 3 : 1}
              patternUnits="userSpaceOnUse"
            >
              <path
                d={dots(shade)}
                transform={`scale(${fine ? 1 / 12 : 1 / 4})`}
              />
            </pattern>
            <path
              d={path}
              fill={`url(#print-${fine ? 'fine-' : ''}${shade})`}
            />
          </g>
        ),
    )}
  </svg>
)
