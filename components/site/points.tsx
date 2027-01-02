import type { LucideIcon } from 'lucide-react'

export type Point = { icon: LucideIcon; title: string; text: string }

/** Short statements, two beside each other, each with its picture. */
export const Points = ({ points }: { points: Point[] }) => (
  <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
    {points.map(({ icon: Icon, title, text }) => (
      <li key={title} className="flex gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-[15px] bg-tile">
          <Icon aria-hidden className="size-[22px]" strokeWidth={1.75} />
        </span>
        <div>
          <h3 className="font-medium text-[17px] tracking-[-0.015em]">
            {title}
          </h3>
          <p className="mt-1 text-[15px] text-muted-foreground leading-relaxed">
            {text}
          </p>
        </div>
      </li>
    ))}
  </ul>
)
