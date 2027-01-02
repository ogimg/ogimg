import { ArrowUp, Link2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { dots } from '@/lib/site/dots'
import { cn } from '@/lib/utils'

const Bar = ({ className }: { className: string }) => (
  <span className={cn('block h-1.5 rounded-full bg-tile-strong', className)} />
)

/** Somebody's card. The same one is followed through all four pictures. */
const Card = ({ className }: { className?: string }) => (
  <span
    className={cn(
      'relative block aspect-40/21 overflow-hidden rounded-[10px] bg-panel shadow-panel',
      className,
    )}
  >
    <svg
      viewBox="0 0 160 84"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className="absolute inset-0 size-full"
    >
      <pattern
        id="step-print"
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
      >
        <path d={dots(10)} transform="scale(2)" className="fill-ink" />
      </pattern>
      <circle cx="126" cy="60" r="44" fill="url(#step-print)" />
      <circle cx="140" cy="70" r="32" className="fill-ink" />
      <rect x="12" y="12" width="12" height="12" className="fill-foreground" />
      <rect x="12" y="52" width="56" height="7" className="fill-foreground" />
      <rect x="12" y="64" width="38" height="7" className="fill-foreground" />
    </svg>
  </span>
)

const corners = [
  '-top-1 -left-1',
  '-top-1 -right-1',
  '-bottom-1 -left-1',
  '-right-1 -bottom-1',
]

/** On the canvas, picked up. */
const Make = () => (
  <>
    <span className="sheet absolute inset-0" />
    <span className="relative w-[72%] max-w-44 outline outline-2 outline-ink">
      <Card className="w-full rounded-none" />
      {corners.map((corner) => (
        <span
          key={corner}
          className={cn(
            'absolute size-2.5 rounded-full border-[1.5px] border-ink bg-white',
            corner,
          )}
        />
      ))}
    </span>
  </>
)

/** In a chat, where the link unfolds into it. */
const Publish = () => (
  <span className="w-[78%] max-w-48 rounded-[16px] rounded-bl-[5px] bg-tile p-2">
    <Card className="w-full" />
    <span className="flex items-center gap-1.5 px-1.5 pt-2.5 pb-1 text-[12px]">
      <Link2 aria-hidden className="size-3.5 text-muted-foreground" />
      yoursite.com
    </span>
  </span>
)

/** A note with three short answers. */
const Send = () => (
  <span className="w-[78%] max-w-48 rounded-[16px] bg-panel p-4 shadow-float">
    <span className="block font-medium text-[13px] text-ink">yoursite.com</span>
    <Bar className="mt-3.5 w-3/5" />
    <Bar className="mt-2.5 w-full" />
    <Bar className="mt-2.5 w-3/5" />
    <span className="lit mt-4 ml-auto grid size-8 place-items-center rounded-full text-white">
      <ArrowUp aria-hidden className="size-4" />
    </span>
  </span>
)

const empty = 'aspect-40/21 rounded-[9px] bg-tile'

/** Among the others, with an address of its own. */
const Shown = () => (
  <span className="grid w-[78%] max-w-[202px] justify-items-center gap-4">
    <span className="grid w-full grid-cols-2 gap-2.5">
      <span className={empty} />
      <Card className="rounded-[9px] outline-2 outline-ink outline-offset-2" />
      <span className={empty} />
      <span className={empty} />
    </span>
    <span className="rounded-full bg-tile px-3 py-1.5 text-[12px] text-muted-foreground">
      /showcase?card=<span className="text-foreground">yours</span>
    </span>
  </span>
)

const steps: { title: string; text: string; picture: ReactNode }[] = [
  {
    title: 'Make your card',
    text: 'In the editor, from a link, a template or an empty canvas.',
    picture: <Make />,
  },
  {
    title: 'Put it on your site',
    text: 'Export it and add the tags. Preview in the editor has them ready to copy.',
    picture: <Publish />,
  },
  {
    title: 'Send us a note',
    text: 'Your link, your name and one sentence. On GitHub, on X or by email.',
    picture: <Send />,
  },
  {
    title: 'Find it here',
    text: 'We look at it, add it by hand and send you its own link to share.',
    picture: <Shown />,
  },
]

/** From an empty canvas to a place on the wall. */
export const Steps = () => (
  <ol className="grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
    {steps.map(({ title, text, picture }, index) => (
      <li key={title}>
        <span
          aria-hidden
          className="relative grid h-56 place-items-center overflow-hidden rounded-[22px] bg-panel shadow-panel"
        >
          {picture}
        </span>
        <h3 className="mt-5 flex gap-2 px-1 font-medium text-[17px]">
          <span className="text-faint tabular-nums">{index + 1}</span>
          {title}
        </h3>
        <p className="mt-1 px-1 text-[15px] text-muted-foreground leading-relaxed">
          {text}
        </p>
      </li>
    ))}
  </ol>
)
