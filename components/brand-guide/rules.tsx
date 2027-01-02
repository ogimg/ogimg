import { Check, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { LogoMark, Wordmark } from '@/components/brand/logo'
import { Tile } from './tile'

const allowed = [
  'Use the logo to link to ogimg or to write about it.',
  'Pick the version that stands out from what is behind it.',
  'Put the badge on anything you made with ogimg.',
]

const Lockup = () => (
  <span className="flex items-center gap-3">
    <LogoMark className="size-12" />
    <Wordmark className="text-[42px] leading-none" />
  </span>
)

const mistakes: { rule: string; className?: string; picture: ReactNode }[] = [
  {
    rule: 'Stretch it.',
    picture: (
      <span className="scale-x-125 scale-y-75">
        <Lockup />
      </span>
    ),
  },
  {
    rule: 'Turn it.',
    picture: (
      <span className="-rotate-14">
        <Lockup />
      </span>
    ),
  },
  {
    rule: 'Give it other colors.',
    picture: (
      <span className="flex items-center gap-3">
        <LogoMark className="size-12 text-[#f5411c]" />
        <Wordmark className="text-[#0b8a4b] text-[42px] leading-none" />
      </span>
    ),
  },
  {
    rule: 'Add shadows or a glow.',
    picture: (
      <span className="drop-shadow-[0_10px_9px_rgb(36_64_255/0.75)]">
        <Lockup />
      </span>
    ),
  },
  {
    rule: 'Crowd it.',
    picture: (
      <span className="flex items-center font-semibold text-[42px] leading-none tracking-tight">
        by
        <Lockup />
        &co
      </span>
    ),
  },
  {
    rule: 'Lose it on a busy picture.',
    className:
      'bg-[url(/wallpapers/acid-shift.webp)] bg-cover bg-center light text-foreground',
    picture: <Lockup />,
  },
]

/** What is welcome, in words, and what is not, in pictures. */
export const Rules = () => (
  <div className="grid gap-10">
    <ul className="grid gap-x-8 gap-y-4 md:grid-cols-3">
      {allowed.map((rule) => (
        <li
          key={rule}
          className="flex gap-3 text-pretty text-[15px] leading-relaxed"
        >
          <span className="mt-1 grid size-4.5 shrink-0 place-items-center rounded-full bg-foreground text-background">
            <Check aria-hidden className="size-2.5" strokeWidth={3.5} />
          </span>
          {rule}
        </li>
      ))}
    </ul>
    <div>
      <h3 className="mb-4 font-medium text-[15px]">Please do not</h3>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {mistakes.map(({ rule, className, picture }) => (
          <li key={rule}>
            <Tile
              className={`h-44 ${className ?? ''}`}
              footer={
                <span className="flex items-center gap-2.5">
                  <X
                    aria-hidden
                    className="size-4 text-danger"
                    strokeWidth={2.5}
                  />
                  {rule}
                </span>
              }
            >
              {picture}
            </Tile>
          </li>
        ))}
      </ul>
    </div>
  </div>
)
