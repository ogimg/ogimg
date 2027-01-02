import { Download } from 'lucide-react'
import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { badgeCode, badgeTones, words } from '@/constants/brand'
import { SITE_INFO } from '@/constants/site'
import { Tile } from './tile'

/** Our own Open Graph image, whole, with its file. */
export const LinkCard = () => (
  <Tile
    className="h-auto"
    footer={
      <>
        <span className="flex-1">1200 × 630</span>
        <CopyButton
          text={SITE_INFO.openGraphImage}
          label="Copy address"
          variant="ghost"
        />
        <Button variant="ghost" size="sm" asChild>
          <a href="/og-image.png" download="ogimg-link-card.png">
            <Download /> PNG
          </a>
        </Button>
      </>
    }
  >
    {/* biome-ignore lint/performance/noImgElement: this is the file itself. */}
    <img
      src="/og-image.png"
      alt="The ogimg link card: Open Graph images worth clicking, beside a large O printed in blue dots"
      width={1200}
      height={630}
      loading="lazy"
      className="h-auto w-full"
    />
  </Tile>
)

/** The badge on both papers, with the code to paste. */
export const Badges = () => (
  <div className="grid gap-4 sm:grid-cols-2">
    {badgeTones.map((tone) => (
      <Tile
        key={tone}
        className={`h-44 ${tone}`}
        footer={
          <>
            <span className="flex-1">On {tone}</span>
            {Object.entries(badgeCode(tone)).map(([kind, code]) => (
              <CopyButton
                key={kind}
                text={code}
                label={kind}
                variant="ghost"
                aria-label={`Copy the badge as ${kind}`}
              />
            ))}
          </>
        }
      >
        {/* biome-ignore lint/performance/noImgElement: a small drawing, nothing to optimize */}
        <img src={`/brand/badge-${tone}.svg`} alt="Made with ogimg" />
      </Tile>
    ))}
  </div>
)

/** What to call it and how to describe it, ready to copy. */
export const Words = () => (
  <ul className="-my-5 divide-y divide-hairline">
    {words.map(({ name, text, note }) => (
      <li
        key={name}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-2 py-5 md:grid-cols-[140px_minmax(0,1fr)_auto]"
      >
        <h3 className="text-[14px] text-muted-foreground leading-relaxed">
          {name}
        </h3>
        <p className="text-[17px] leading-relaxed max-md:col-span-2 max-md:row-start-2">
          {text}
          {note && (
            <span className="block text-[15px] text-muted-foreground">
              {note}
            </span>
          )}
        </p>
        <CopyButton text={text} aria-label={`Copy: ${name}`} />
      </li>
    ))}
  </ul>
)
