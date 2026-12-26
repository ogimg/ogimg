import { RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** Rough shapes of a page: a hero, a row of cards, a split and a list. */
const Blocks = () => (
  <div className="grid gap-9 p-8 pb-0 [&_span]:rounded-lg [&_span]:bg-tile">
    <div className="grid gap-3">
      <span className="h-3 w-24" />
      <span className="mt-6 h-9 w-3/4" />
      <span className="h-9 w-1/2" />
      <span className="mt-2 h-40 w-full" />
    </div>
    <div className="grid grid-cols-3 gap-3">
      <span className="h-24" />
      <span className="h-24" />
      <span className="h-24" />
    </div>
    <div className="grid grid-cols-2 items-center gap-4">
      <span className="h-36" />
      <div className="grid gap-2.5">
        <span className="h-5 w-4/5" />
        <span className="h-3 w-full" />
        <span className="h-3 w-2/3" />
      </div>
    </div>
  </div>
)

/** Shows what the server is doing: scrolling the page from top to bottom. */
export function PageLoading({
  site,
  error,
  onRetry,
}: {
  site: string
  error: string
  onRetry: () => void
}) {
  if (error)
    return (
      <div
        role="alert"
        className="grid h-full place-content-center justify-items-center gap-4 p-8 text-center"
      >
        <p className="max-w-[34ch] text-[15px] leading-[1.5]">{error}</p>
        <Button onClick={onRetry}>
          <RotateCw /> Try again
        </Button>
      </div>
    )
  return (
    <div className="grid h-full place-items-center overflow-hidden p-6">
      <div className="h-[min(440px,72%)] w-[min(340px,80%)] overflow-hidden rounded-[18px] bg-panel shadow-board">
        <div
          aria-hidden
          className="animate-[page-scroll_7s_linear_infinite] motion-reduce:animate-none"
        >
          <Blocks />
          <Blocks />
        </div>
      </div>
      <output className="absolute bottom-6 flex items-center gap-2.5 rounded-full bg-panel py-2.5 pr-4 pl-4 text-sm shadow-float">
        <span
          aria-hidden
          className="size-3 animate-spin rounded-full border-2 border-tile-strong border-t-ink [animation-duration:900ms]"
        />
        Scrolling through {site}
      </output>
    </div>
  )
}
