import { Download } from 'lucide-react'
import type { ReactNode } from 'react'
import { LogoMark, Wordmark } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CopySvg } from './copy-svg'
import { Guides } from './guides'

export type LogoFile = 'symbol' | 'lockup' | 'wordmark'

const corners = [0, 100]

/** The tops of the small letters, the line they stand on, and the g below it. */
const letterLines = [35, 85, 108.4]

const drawings: Record<LogoFile, ReactNode> = {
  symbol: (
    <span className="relative">
      <Guides x={corners} y={corners} />
      <LogoMark className="size-24" />
    </span>
  ),
  lockup: (
    <span className="relative flex items-center gap-5">
      <Guides x={corners} y={corners} />
      <span className="relative">
        <Guides x={[100]} />
        <LogoMark className="size-12" />
      </span>
      <Wordmark className="text-[42px] leading-none" />
    </span>
  ),
  wordmark: (
    <span className="relative">
      <Guides x={corners} y={letterLines} />
      <Wordmark className="text-[58px] leading-none" />
    </span>
  ),
}

type TileProps = {
  name: string
  /** The address of the files, without the ending. */
  path: string
  className?: string
  children: ReactNode
}

/** A drawing between its guides, with its files underneath. */
const Tile = ({ name, path, className, children }: TileProps) => (
  <div className="overflow-hidden rounded-[22px] bg-panel shadow-panel">
    <div
      className={cn(
        'group/logo grid h-60 place-items-center overflow-hidden bg-panel text-foreground',
        className,
      )}
    >
      {children}
    </div>
    <div className="flex items-center gap-1 border-hairline border-t py-2 pr-2 pl-4">
      <span className="flex-1 text-[13px] text-muted-foreground">{name}</span>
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
)

/** One drawing on light and on dark. */
export const LogoTiles = ({ file }: { file: LogoFile }) => (
  <div className="grid gap-4 sm:grid-cols-2">
    <Tile name="On light" path={`/brand/${file}-black`} className="light">
      {drawings[file]}
    </Tile>
    <Tile name="On dark" path={`/brand/${file}-white`} className="dark">
      {drawings[file]}
    </Tile>
  </div>
)

export const AppIconTile = () => (
  <Tile name="On any background" path="/brand/app-icon">
    <span className="relative">
      <Guides x={corners} y={corners} wide />
      {/* biome-ignore lint/performance/noImgElement: a small drawing, nothing to optimize */}
      <img
        src="/brand/app-icon.svg"
        alt=""
        className="size-28 rounded-[26px] shadow-float"
      />
    </span>
  </Tile>
)
