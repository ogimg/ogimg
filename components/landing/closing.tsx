import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Horizon } from '@/components/dither/horizon'
import { Button } from '@/components/ui/button'

/** A last invitation, over a printed horizon that fades into the page. */
export const Closing = () => (
  <div className="relative overflow-hidden">
    <div className="relative z-10 grid justify-items-center gap-7 px-6 pt-24 pb-[clamp(330px,38vw,390px)] text-center md:pt-32">
      <h2 className="max-w-2xl font-display font-medium text-[clamp(38px,6vw,68px)] leading-[0.98] tracking-[-0.05em]">
        Give your next link a proper cover
      </h2>
      <Button variant="primary" size="lg" asChild className="group">
        <Link href="/editor">
          Open the editor
          <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
        </Link>
      </Button>
    </div>
    <Horizon />
  </div>
)
