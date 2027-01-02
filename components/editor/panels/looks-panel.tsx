'use client'

import { Copy, Download, ImageOff, RotateCw, ScanText } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { buildLooks, type Look } from '@/lib/editor/looks'
import type { Subject } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { AssetImage } from '../asset-image'
import { useEditor } from '../context'
import { SchemeField } from '../start/website-form'
import { useCommands } from '../use-commands'

/** One of the two pictures a site can give, as a tile to choose. */
function SourceTile({
  label,
  asset,
  selected,
  onSelect,
}: {
  label: string
  asset?: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={!asset}
      onClick={onSelect}
      className="pressable group min-w-0 text-left disabled:pointer-events-none"
    >
      <span
        className={cn(
          'grid aspect-[1200/630] place-items-center overflow-hidden rounded-[11px] outline-2 outline-transparent outline-offset-2 transition-[outline-color] duration-150',
          asset
            ? 'bg-tile-strong group-hover:outline-ink/50 group-aria-pressed:outline-ink'
            : 'border border-faint/50 border-dashed',
        )}
      >
        {asset ? (
          <AssetImage
            asset={asset}
            className="size-full object-cover object-top"
          />
        ) : (
          <ImageOff className="size-4 text-faint" />
        )}
      </span>
      <span className="mt-2 block truncate px-0.5 text-muted-foreground text-xs group-aria-pressed:text-foreground">
        {label}
      </span>
    </button>
  )
}

/** Where the picture came from, the image the site has now, and retakes. */
function SourceCard({ subject }: { subject: Subject }) {
  const commands = useCommands()
  const busy = useEditor((state) => state.capturing !== null)
  const { source, site, icon, page, card } = subject
  if (!source) return null
  const usesCard = card?.asset === subject.asset
  return (
    <div className="pane grid gap-2.5 p-3.5">
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-[11px] bg-tile font-medium text-sm uppercase">
          <AssetImage asset={icon} className="size-full object-cover">
            {site.charAt(0)}
          </AssetImage>
        </span>
        <span
          className="min-w-0 flex-1 truncate text-[13px]"
          title={source.url}
        >
          {site}
        </span>
        <Tooltip label="Take the picture again">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Take the picture again"
            disabled={busy}
            onClick={() => commands.retakeWebsite()}
          >
            <RotateCw />
          </Button>
        </Tooltip>
      </div>
      <div
        inert={busy}
        className={cn(
          'grid gap-2.5 transition-opacity duration-150',
          busy && 'opacity-40',
        )}
      >
        <div className="grid grid-cols-2 gap-3.5 px-1 pt-1">
          <SourceTile
            label={source.area ? 'Your part' : 'Landing page'}
            asset={page?.asset}
            selected={!usesCard}
            onSelect={() => commands.choosePicture('page')}
          />
          <SourceTile
            label={card ? 'OG image' : 'No OG image'}
            asset={card?.asset}
            selected={usesCard}
            onSelect={() => commands.choosePicture('card')}
          />
        </div>
        {card && (
          <div className="flex gap-2">
            <Button
              variant="tile"
              onClick={() => commands.downloadCard(subject)}
              className="h-11 flex-1 rounded-[14px] text-[13px]"
            >
              <Download /> Download OG image
            </Button>
            <Tooltip label="Copy OG image">
              <Button
                variant="tile"
                size="icon"
                aria-label="Copy OG image"
                onClick={() => commands.copyCard(subject)}
                className="size-11 rounded-[14px]"
              >
                <Copy />
              </Button>
            </Tooltip>
          </div>
        )}
        <Button
          variant="tile"
          onClick={() => commands.openPage(source.url, source.scheme)}
          className="h-11 rounded-[14px] text-[13px]"
        >
          <ScanText /> Choose another part
        </Button>
        <SchemeField value={source.scheme} onChange={commands.retakeWebsite} />
      </div>
    </div>
  )
}

/** One subject laid out many ways. Edited words carry over between looks. */
export function LooksPanel({
  subject,
  onPick,
}: {
  subject: Subject
  onPick?: () => void
}) {
  const commands = useCommands()
  const [looks, setLooks] = useState<Look[]>([])
  // The chosen look changes nothing about how the others are drawn.
  const content = JSON.stringify({ ...subject, look: '' })
  useEffect(() => {
    let current = true
    buildLooks(JSON.parse(content)).then((next) => current && setLooks(next))
    return () => {
      current = false
    }
  }, [content])

  return (
    <div className="grid gap-2.5">
      <SourceCard subject={subject} />
      <div className="grid gap-3 px-0.5">
        {looks.map(({ id, name, design }) => (
          <button
            key={id}
            type="button"
            aria-label={`Use the ${name} look`}
            aria-pressed={subject.look === id}
            onClick={() => {
              void commands.chooseLook(id)
              onPick?.()
            }}
            className="pressable overflow-hidden rounded-[20px] shadow-panel outline-2 outline-transparent outline-offset-2 transition-[outline-color,transform] duration-150 hover:outline-ink/50 aria-pressed:outline-ink"
          >
            <DesignPreview design={design} width={500} />
          </button>
        ))}
      </div>
    </div>
  )
}
