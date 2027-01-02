import { ArrowUpRight } from 'lucide-react'
import { fontCredits } from '@/constants/credits'
import { cn } from '@/lib/utils'

const faces = [
  {
    id: 'host',
    name: 'Host Grotesk',
    use: 'Headlines and the wordmark.',
    className: 'font-display font-medium',
    tight: 'tracking-[-0.05em]',
  },
  {
    id: 'geist',
    name: 'Geist',
    use: 'Everything you read and press.',
    className: 'font-sans',
    tight: 'font-medium tracking-[-0.045em]',
  },
  {
    id: 'mono',
    name: 'Geist Mono',
    use: 'Code, sizes and addresses.',
    className: 'font-mono',
    tight: 'tracking-[-0.06em]',
  },
] as const

/** Each typeface at work: two letters, its name and the whole alphabet. */
export const Typefaces = () => (
  <ul className="grid gap-4 md:grid-cols-3">
    {faces.map(({ id, name, use, className, tight }) => (
      <li key={id}>
        <a
          href={fontCredits[id].url}
          target="_blank"
          rel="noreferrer"
          className="group flex h-full flex-col rounded-[22px] bg-panel p-6 shadow-panel"
        >
          <span
            aria-hidden
            className={cn('text-[128px] leading-[1.05]', className, tight)}
          >
            Og
          </span>
          <span
            aria-hidden
            className={cn(
              'mt-6 grid break-all text-[16px] text-muted-foreground leading-[1.6]',
              className,
            )}
          >
            <span>ABCDEFGHIJKLMNOPQRSTUVWXYZ</span>
            <span>abcdefghijklmnopqrstuvwxyz</span>
            <span>0123456789</span>
          </span>
          <span className="mt-auto flex items-start justify-between gap-4 pt-7">
            <span>
              <span className="block font-medium text-[15px]">{name}</span>
              <span className="mt-0.5 block text-[14px] text-muted-foreground">
                {use}
              </span>
            </span>
            <ArrowUpRight
              aria-hidden
              className="size-4 shrink-0 text-faint transition-colors duration-150 group-hover:text-foreground"
            />
          </span>
        </a>
      </li>
    ))}
  </ul>
)
