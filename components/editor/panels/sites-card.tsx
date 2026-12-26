'use client'

import { Download, Globe, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { DesignPreview } from '@/components/design-preview'
import { Card, LinkField } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { cardLookId, type Look, siteLooks } from '@/lib/editor/looks'
import { deleteSite, restoreSite, type SavedSite } from '@/lib/editor/storage'
import type { Subject } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { AssetImage } from '../asset-image'
import { useCommands } from '../use-commands'
import { useSites } from './use-sites'

/** How many templates show before the person asks for the rest. */
const few = 4

/** "stripe.com/pricing", so two pages of one site can be told apart. */
const nameOf = ({ id, subject }: SavedSite) =>
  subject.site + new URL(id).pathname.replace(/\/$/, '')

/** The templates of one site. They are laid out once it is chosen. */
function SiteTemplates({
  subject,
  onUse,
}: {
  subject: Subject
  onUse: (id: string) => void
}) {
  const [looks, setLooks] = useState<Look[]>([])
  const [all, setAll] = useState(false)
  useEffect(() => {
    let current = true
    siteLooks(subject)
      .then((next) => current && setLooks(next))
      .catch(() => {})
    return () => {
      current = false
    }
  }, [subject])

  return (
    <>
      {(all ? looks : looks.slice(0, few)).map(({ id, name, design }) => (
        <button
          key={id}
          type="button"
          aria-label={`Use ${name} for ${subject.site}`}
          onClick={() => onUse(id)}
          className="pressable overflow-hidden rounded-[15px] shadow-panel outline-2 outline-transparent outline-offset-2 transition-[outline-color,transform] duration-150 hover:outline-ink/70"
        >
          <DesignPreview design={design} width={500} />
        </button>
      ))}
      {looks.length > few && (
        <Button
          variant="tile"
          onClick={() => {
            setAll(!all)
            playSound('toggle')
          }}
          className="h-11 rounded-[14px] text-[13px]"
        >
          {all ? 'Show fewer' : `Show all ${looks.length}`}
        </Button>
      )}
    </>
  )
}

/** Templates made from every website the person has opened. */
export function SitesCard({
  onUse,
}: {
  /** Hears which picture is about to go on the canvas. */
  onUse?: (asset: string) => void
}) {
  const commands = useCommands()
  const sites = useSites()
  const [chosen, setChosen] = useState('')
  const [sent, setSent] = useState(0)
  const newest = sites.at(0)
  const stamp = newest?.savedAt
  // A site that just arrived is the one to look at.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the stamp says when it changed.
  useEffect(() => setChosen(newest?.id ?? ''), [stamp])

  const site = sites.find(({ id }) => id === chosen) ?? newest

  async function remove(gone: SavedSite) {
    await deleteSite(gone.id)
    playSound('remove')
    toast(`Removed ${nameOf(gone)}`, {
      action: { label: 'Undo', onClick: () => restoreSite(gone) },
    })
  }

  return (
    <Card
      id="templates-sites"
      title="Your websites"
      icon={Globe}
      summary={sites.length || ''}
    >
      <LinkField
        // Empties the field once a link is on its way.
        key={sent}
        label="Website to get templates from"
        onSubmit={(address) => {
          setSent(sent + 1)
          void commands.collectWebsite(address)
        }}
        className="h-11 pl-3.5 [&_button]:size-8"
      />
      {!site && (
        <p className="px-1 text-[13px] text-muted-foreground leading-[1.45]">
          Add a link to get its OG image and a set of templates made from its
          page.
        </p>
      )}
      {sites.length > 1 && (
        <div className="flex flex-wrap gap-2 px-0.5 py-1">
          {sites.map((item) => (
            <Tooltip key={item.id} label={nameOf(item)}>
              <button
                type="button"
                aria-label={nameOf(item)}
                aria-pressed={item.id === site?.id}
                onClick={() => {
                  setChosen(item.id)
                  playSound('select')
                }}
                className="pressable grid size-9 place-items-center overflow-hidden rounded-[11px] bg-tile font-medium text-sm uppercase outline-2 outline-transparent outline-offset-2 transition-[outline-color] duration-150 hover:outline-ink/40 aria-pressed:outline-ink"
              >
                <AssetImage
                  asset={item.subject.icon}
                  className="size-full object-cover"
                >
                  {item.subject.site.charAt(0)}
                </AssetImage>
              </button>
            </Tooltip>
          ))}
        </div>
      )}
      {site && (
        <>
          <div className="flex h-8 items-center gap-0.5 pl-1">
            <span
              className="mr-auto min-w-0 truncate text-[13px]"
              title={site.id}
            >
              {nameOf(site)}
            </span>
            {site.subject.card && (
              <Tooltip label="Download OG image">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Download the OG image of ${nameOf(site)}`}
                  onClick={() => commands.downloadCard(site.subject)}
                >
                  <Download />
                </Button>
              </Tooltip>
            )}
            <Tooltip label="Remove website">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${nameOf(site)}`}
                onClick={() => remove(site)}
              >
                <Trash2 />
              </Button>
            </Tooltip>
          </div>
          <SiteTemplates
            key={`${site.id} ${site.savedAt}`}
            subject={site.subject}
            onUse={(id) => {
              const { card, asset } = site.subject
              onUse?.(id === cardLookId && card ? card.asset : asset)
              void commands.applySite(site.subject, id)
            }}
          />
        </>
      )}
    </Card>
  )
}
