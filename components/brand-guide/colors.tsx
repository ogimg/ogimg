'use client'

import { useInk } from '@/components/theme/ink'
import { type Ink, pageInks } from '@/components/theme/page-inks'
import { neutrals } from '@/constants/brand'
import { dots, shades } from '@/lib/site/dots'
import { playSound } from '@/lib/sound'
import { CopyValue } from './copy-value'

/** How large one square of print is on the swatches. */
const square = 16
const steps = Array.from({ length: shades - 1 }, (_, at) => at + 1)

/** An ink that turns into its version for dark paper, one row at a time. */
const Blend = ({ ink }: { ink: Ink }) => (
  <svg
    aria-hidden="true"
    height={square * shades}
    shapeRendering="crispEdges"
    className="absolute bottom-0 left-0 w-[calc(100%+1px)]"
    fill={ink.dark}
  >
    {steps.map((shade) => {
      const id = `${ink.name}-${shade}`
      return (
        <g key={shade}>
          <pattern
            id={id}
            width={square}
            height={square}
            patternUnits="userSpaceOnUse"
          >
            <path d={dots(shade)} transform={`scale(${square / 4})`} />
          </pattern>
          <rect
            y={square * (shade - 1)}
            width="100%"
            height={square}
            fill={`url(#${id})`}
          />
        </g>
      )
    })}
    <rect y={square * (shades - 1)} width="100%" height={square} />
  </svg>
)

/** The inks. Pressing one reprints the whole page with it. */
export function Inks() {
  const { ink: current, setInk } = useInk()
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-6">
      {pageInks.map((ink) => (
        <li
          key={ink.name}
          className="overflow-hidden rounded-[22px] bg-panel shadow-panel"
        >
          <button
            type="button"
            aria-pressed={ink === current}
            aria-label={`Print this page in ${ink.name}`}
            onClick={() => {
              setInk(ink)
              playSound('select')
            }}
            className="group relative block h-72 w-full overflow-hidden text-white"
            style={{ background: ink.light }}
          >
            <Blend ink={ink} />
            <span className="absolute top-3.5 left-4 font-medium text-[13px] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-pressed:opacity-100">
              {ink === current ? 'On this page' : 'Try it'}
            </span>
          </button>
          <div className="px-4 pt-3 pb-3.5">
            <h3 className="font-medium text-sm">{ink.name}</h3>
            <p className="mt-1 flex justify-between gap-2">
              <CopyValue value={ink.light} />
              <CopyValue value={ink.dark} />
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** The quiet colors around the print. */
export const Neutrals = () => (
  <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-hairline shadow-panel sm:grid-cols-3 lg:grid-cols-6">
    {neutrals.map(({ name, value, use }) => (
      <li key={name} className="bg-panel p-4">
        <span
          aria-hidden
          className="block h-16 rounded-[12px] border border-foreground/10"
          style={{ background: value }}
        />
        <h3 className="mt-3 font-medium text-sm">{name}</h3>
        <p className="text-[13px] text-muted-foreground">{use}</p>
        <CopyValue value={value} className="mt-1" />
      </li>
    ))}
  </ul>
)
