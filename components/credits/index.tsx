import { ArrowUpRight } from 'lucide-react'
import { type Credit, fontCredits } from '@/constants/credits'
import { fontIds, fontList } from '@/lib/editor/fonts'
import { fontFamily } from '@/lib/fonts'
import { Picture } from './picture'

const arrow =
  'size-4 shrink-0 text-faint opacity-0 transition-opacity duration-150 group-hover/credit:opacity-100 group-focus-visible/credit:opacity-100 [@media(hover:none)]:opacity-100'

/** Who made something, what it does here, and what it may be used for. */
export const CreditList = ({ credits }: { credits: Credit[] }) => (
  <ul className="@container -my-3 divide-y divide-hairline">
    {credits.map(({ name, by, use, license, url, show }) => (
      <li key={name}>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="group/credit grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 rounded-[18px] py-4 @2xl:grid-cols-[auto_200px_minmax(0,1fr)_auto]"
        >
          <Picture show={show} />
          <span className="min-w-0">
            <span className="block truncate font-medium text-[17px] tracking-[-0.015em]">
              {name}
            </span>
            <span className="block truncate text-[14px] text-muted-foreground">
              {by}
            </span>
          </span>
          <span className="text-[15px] text-muted-foreground leading-[1.5] @max-2xl:col-span-3 @max-2xl:row-start-2">
            {use}
          </span>
          <span className="flex items-center justify-end gap-2 text-[14px] text-muted-foreground @2xl:w-36">
            <ArrowUpRight aria-hidden className={arrow} />
            {license}
          </span>
        </a>
      </li>
    ))}
  </ul>
)

/** Every typeface in its own letters, over the name of who drew it. */
export const FontCredits = () => (
  <ul className="-my-3 grid gap-x-10 sm:grid-cols-2">
    {fontIds.map((id) => (
      <li key={id} className="border-hairline border-b">
        <a
          href={fontCredits[id].url}
          target="_blank"
          rel="noreferrer"
          className="group/credit flex items-center justify-between gap-3 rounded-[14px] py-3.5"
        >
          <span className="min-w-0">
            <span
              className="block truncate text-[23px] leading-[1.35]"
              style={{
                fontFamily: fontFamily(id),
                letterSpacing: `${fontList[id].tracking}em`,
              }}
            >
              {fontList[id].label}
            </span>
            <span className="block truncate text-[14px] text-muted-foreground">
              {fontCredits[id].by}
            </span>
          </span>
          <ArrowUpRight aria-hidden className={arrow} />
        </a>
      </li>
    ))}
  </ul>
)
