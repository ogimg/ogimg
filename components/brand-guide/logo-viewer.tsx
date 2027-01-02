'use client'

import { Download } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { LogoMark, Wordmark } from '@/components/brand/logo'
import { CopySvg } from '@/components/site/copy-svg'
import { Guides } from '@/components/site/guides'
import { useInk } from '@/components/theme/ink'
import { Button } from '@/components/ui/button'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

const corners = [0, 100]

/** The tops of the small letters, the line they stand on, and the g below it. */
const letterLines = [35, 85, 108.4]

const AppIcon = ({ className }: { className?: string }) => (
  // biome-ignore lint/performance/noImgElement: a small drawing, nothing to optimize
  <img src="/brand/app-icon.svg" alt="" className={className} />
)

type Version = {
  file: 'symbol' | 'lockup' | 'wordmark' | 'app-icon'
  name: string
  use: string
  small: ReactNode
  large: ReactNode
}

const versions: Version[] = [
  {
    file: 'lockup',
    name: 'Logo',
    use: 'Symbol and name together. Use this one when there is room.',
    small: (
      <span className="flex items-center gap-2.5">
        <LogoMark />
        <Wordmark />
      </span>
    ),
    large: (
      <span className="relative flex items-center gap-4 md:gap-8">
        <Guides x={corners} y={corners} wide />
        <span className="relative">
          <Guides x={[100]} />
          <LogoMark className="size-15 md:size-24" />
        </span>
        <Wordmark className="text-[52px] leading-none md:text-[84px]" />
      </span>
    ),
  },
  {
    file: 'symbol',
    name: 'Symbol',
    use: 'For small places: an avatar, a favicon, a button.',
    small: <LogoMark className="size-9" />,
    large: (
      <span className="relative block">
        <Guides x={corners} y={corners} wide />
        <LogoMark className="size-36 md:size-48" />
      </span>
    ),
  },
  {
    file: 'wordmark',
    name: 'Wordmark',
    use: 'Only where the symbol is already near. Always lowercase.',
    small: <Wordmark className="text-[26px]" />,
    large: (
      <span className="relative block">
        <Guides x={corners} y={letterLines} wide />
        <Wordmark className="text-[92px] leading-none md:text-[148px]" />
      </span>
    ),
  },
  {
    file: 'app-icon',
    name: 'App icon',
    use: 'For places that ask for a filled square: a phone, a store, a profile.',
    small: <AppIcon className="size-10 rounded-[10px]" />,
    large: (
      <span className="relative block">
        <Guides x={corners} y={corners} wide />
        <AppIcon className="size-36 rounded-[34px] shadow-float md:size-44 md:rounded-[41px]" />
      </span>
    ),
  },
]

/** What the logo stands on. Ink asks for the white files too. */
const papers = [
  { name: 'Light', stage: 'light bg-panel', dot: 'bg-white', tone: 'black' },
  { name: 'Dark', stage: 'dark bg-panel', dot: 'bg-[#151517]', tone: 'white' },
  {
    name: 'Ink',
    stage: 'dark bg-[image:linear-gradient(var(--primary),var(--primary))]',
    dot: 'bg-primary',
    tone: 'white',
  },
]

/** Every version of the logo, large, on the paper of your choice. */
export function LogoViewer() {
  const [version, setVersion] = useState(versions[0])
  const [chosen, setChosen] = useState<(typeof papers)[number]>()
  const { ink, tone } = useInk()
  // Until someone picks a paper, it is the one the page is on.
  const paper = chosen ?? papers[tone === ink.dark ? 1 : 0]
  const { file, name, use, large } = version
  const path =
    file === 'app-icon' ? `/brand/${file}` : `/brand/${file}-${paper.tone}`

  return (
    <div className="grid gap-4">
      <div className="overflow-hidden rounded-[28px] bg-panel shadow-panel">
        <div
          className={cn(
            'group/logo relative grid h-80 place-items-center overflow-hidden text-foreground md:h-[460px]',
            chosen ? chosen.stage : 'bg-panel',
          )}
        >
          <div key={file} className="focus-in">
            {large}
          </div>
          <fieldset className="absolute top-4 right-4 flex gap-1 rounded-full bg-foreground/[0.06] p-1">
            <legend className="sr-only">Background</legend>
            {papers.map((option) => (
              <button
                key={option.name}
                type="button"
                title={option.name}
                aria-label={option.name}
                aria-pressed={option === paper}
                onClick={() => {
                  setChosen(option)
                  playSound('select')
                }}
                className="pressable grid size-8 place-items-center rounded-full ring-foreground/50 aria-pressed:ring-[1.5px]"
              >
                <span
                  className={cn(
                    'size-5.5 rounded-full border border-foreground/15',
                    option.dot,
                  )}
                />
              </button>
            ))}
          </fieldset>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-hairline border-t px-5 py-4 md:px-6">
          <p className="min-w-60 flex-1 text-[15px] text-muted-foreground leading-snug">
            <span className="font-medium text-foreground">{name}.</span> {use}
          </p>
          <div className="-ml-3 flex gap-1 md:ml-0">
            <CopySvg path={`${path}.svg`} />
            {(['svg', 'png'] as const).map((format) => (
              <Button key={format} variant="ghost" size="sm" asChild>
                <a
                  href={`${path}.${format}`}
                  download={`ogimg-${path.split('/').pop()}.${format}`}
                >
                  <Download /> {format.toUpperCase()}
                </a>
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {versions.map((option) => (
          <button
            key={option.file}
            type="button"
            aria-pressed={option === version}
            onClick={() => {
              setVersion(option)
              playSound('select')
            }}
            className="pressable group/logo grid h-32 grid-rows-[1fr_auto] place-items-center rounded-[20px] bg-panel pb-3.5 shadow-panel ring-ink aria-pressed:ring-2"
          >
            <span aria-hidden className="self-center pt-3">
              {option.small}
            </span>
            <span className="text-[13px] text-muted-foreground">
              {option.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
