import { ArrowUpRight, PencilRuler } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import type { ShowcaseCard } from '@/constants/showcase'
import { siteName } from './slots'

const Fact = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="flex items-baseline justify-between gap-6 py-3">
    <dt className="shrink-0 text-muted-foreground">{name}</dt>
    <dd className="text-right">{children}</dd>
  </div>
)

const outside = { target: '_blank', rel: 'noreferrer' }

type CardDialogProps = {
  card: ShowcaseCard
  open: boolean
  onClose: () => void
}

/** One card, large, with the page soft behind it and its story beside it. */
export const CardDialog = ({ card, open, onClose }: CardDialogProps) => (
  <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
    <DialogContent
      overlayClassName="backdrop-blur-xl bg-background/55 dark:bg-background/65"
      className="grid max-w-[1160px] overflow-y-auto lg:grid-cols-[minmax(0,1fr)_340px] lg:overflow-hidden"
    >
      <div className="relative grid place-items-center overflow-hidden rounded-t-[28px] bg-tile p-5 max-lg:pt-16 sm:p-10 lg:min-h-[560px] lg:rounded-l-[28px] lg:rounded-tr-none">
        {/* The card lights the wall behind it with its own colors. */}
        {/* biome-ignore lint/performance/noImgElement: the same file, already loaded. */}
        <img
          src={card.image}
          alt=""
          className="absolute inset-0 size-full scale-150 object-cover opacity-60 blur-[64px] saturate-150 dark:opacity-35"
        />
        {/* biome-ignore lint/performance/noImgElement: a link card is small already, and it is shown as it is. */}
        <img
          src={card.image}
          alt={card.alt}
          width={1200}
          height={630}
          className="relative h-auto w-full rounded-[14px] shadow-float"
        />
      </div>
      <div className="flex flex-col p-6 lg:p-7">
        <DialogTitle className="pr-10 font-display font-medium text-[28px] leading-tight tracking-[-0.04em]">
          {card.name}
        </DialogTitle>
        <DialogDescription className="mt-3 text-[15px] text-muted-foreground leading-relaxed">
          {card.about}
        </DialogDescription>
        <dl className="my-6 divide-y divide-hairline border-hairline border-y text-[14px]">
          <Fact name="Made by">
            <a
              href={card.by.url}
              {...outside}
              className="font-medium underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
            >
              {card.by.name}
            </a>
          </Fact>
          {card.using && <Fact name="Made of">{card.using}</Fact>}
        </dl>
        <div className="mt-auto grid gap-2.5">
          <Button variant="primary" size="lg" asChild>
            <a href={card.url} {...outside}>
              Visit {siteName(card.url)} <ArrowUpRight />
            </a>
          </Button>
          {card.template && (
            <Button variant="secondary" size="lg" asChild>
              <Link href={`/editor?template=${card.template}`}>
                <PencilRuler /> Use as a template
              </Link>
            </Button>
          )}
        </div>
      </div>
    </DialogContent>
  </Dialog>
)
