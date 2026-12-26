import { Download } from 'lucide-react'
import { Logo, LogoMark, Wordmark } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CopySvg } from './copy-svg'

export type LogoFile = 'symbol' | 'lockup' | 'wordmark'

const drawings = {
  // The disc keeps the paper's lines out of the window in the ring.
  symbol: <LogoMark className="size-24 rounded-full bg-panel" />,
  lockup: <Logo className="scale-[2.1] max-sm:scale-[1.6]" />,
  wordmark: <Wordmark className="scale-[2.6] max-sm:scale-[2]" />,
}

const tones = [
  { id: 'black', name: 'On light', scheme: 'light' },
  { id: 'white', name: 'On dark', scheme: 'dark' },
] as const

/** One drawing on light and on dark, with its files underneath. */
export const LogoTiles = ({ file }: { file: LogoFile }) => (
  <ul className="grid gap-4 sm:grid-cols-2">
    {tones.map(({ id, name, scheme }) => {
      const path = `/brand/${file}-${id}`
      return (
        <li
          key={id}
          className="overflow-hidden rounded-[22px] bg-panel shadow-panel"
        >
          <div
            className={cn(
              scheme,
              'sheet relative grid h-60 place-items-center bg-panel text-foreground',
            )}
          >
            <span className="relative">{drawings[file]}</span>
          </div>
          <div className="flex items-center gap-1 border-hairline border-t py-2 pr-2 pl-4">
            <span className="flex-1 text-[13px] text-muted-foreground">
              {name}
            </span>
            <CopySvg path={`${path}.svg`} />
            {(['svg', 'png'] as const).map((format) => (
              <Button key={format} variant="ghost" size="sm" asChild>
                <a
                  href={`${path}.${format}`}
                  download={`ogimg-${file}-${id}.${format}`}
                >
                  <Download /> {format.toUpperCase()}
                </a>
              </Button>
            ))}
          </div>
        </li>
      )
    })}
  </ul>
)
