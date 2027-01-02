import type { ReactNode } from 'react'
import { LogoMark, Wordmark } from '@/components/brand/logo'
import { mark } from '@/lib/site/mark'
import { PrintedMark } from './printed-mark'
import { Tile } from './tile'

const lines = Array.from({ length: mark.grid + 1 }, (_, at) => at)

/** The O on the sheet it was drawn on, twelve squares each way. */
const Sheet = ({ children }: { children: ReactNode }) => (
  <svg
    viewBox={`0 0 ${mark.grid} ${mark.grid}`}
    aria-hidden="true"
    className="size-48 overflow-visible"
  >
    {children}
    <path
      d={lines
        .map((at) => `M${at} -.75V${mark.grid + 0.75}M-.75 ${at}H12.75`)
        .join('')}
      className="stroke-foreground/15"
      strokeWidth="1"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)

/** From a ring of squares to the picture on our link card. */
export const Drawing = () => (
  <div className="grid gap-4 md:grid-cols-3">
    <Tile className="h-72" footer="A ring, on a sheet of 12 by 12 squares.">
      <Sheet>
        <path d={mark.shape} className="fill-foreground" />
        <path d={mark.light} className="fill-foreground" />
      </Sheet>
    </Tile>
    <Tile className="h-72" footer="Light takes every other square away.">
      <Sheet>
        <path d={mark.shape} className="fill-foreground" />
        <path d={mark.light} className="fill-ink/25" />
      </Sheet>
    </Tile>
    <Tile
      className="h-72"
      footer="Printed large, all of its shade is made of dots."
    >
      <PrintedMark className="size-48" />
    </Tile>
  </div>
)

const sizes = [12, 24, 36, 48, 96]

/** The room the logo needs, and the sizes at which it is sharpest. */
export const RoomAndSizes = () => (
  <div className="grid gap-4 md:grid-cols-2">
    <Tile
      className="h-72"
      footer="Keep half the width of the symbol free on every side."
    >
      <div className="relative p-7.5">
        <span
          aria-hidden
          className="absolute inset-0 rounded-[3px] bg-[repeating-linear-gradient(135deg,currentColor_0_1px,transparent_1px_7px)] text-ink opacity-30"
        />
        <span
          aria-hidden
          className="absolute inset-0 rounded-[3px] border border-ink/50 border-dashed"
        />
        <div className="relative flex items-center gap-4 bg-panel">
          <LogoMark className="size-15" />
          <Wordmark className="text-[52px] leading-none" />
        </div>
      </div>
    </Tile>
    <Tile
      className="h-72"
      footer="The symbol is sharpest at 12 pixels and its multiples. Never smaller than 12."
    >
      <ul className="flex items-end gap-4 sm:gap-6">
        {sizes.map((size) => (
          <li key={size} className="grid justify-items-center gap-4">
            <svg
              viewBox={`0 0 ${mark.grid} ${mark.grid}`}
              width={size}
              height={size}
              aria-hidden="true"
              className="fill-current"
            >
              <path d={mark.shape} />
            </svg>
            <span className="font-mono text-[12px] text-muted-foreground tabular-nums">
              {size}
            </span>
          </li>
        ))}
      </ul>
    </Tile>
  </div>
)
