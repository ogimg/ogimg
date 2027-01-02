import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

/** A place that is still free. It turns when its `group` is under the pointer. */
export const PlusRing = ({ className }: { className: string }) => (
  <span
    aria-hidden
    className={cn(
      'grid shrink-0 place-items-center rounded-full border border-faint border-dashed text-muted-foreground transition-[border-color,color,rotate] duration-300 ease-out group-hover:rotate-90 group-hover:border-foreground group-hover:text-foreground',
      className,
    )}
  >
    <Plus className="size-1/2" strokeWidth={1.75} />
  </span>
)
