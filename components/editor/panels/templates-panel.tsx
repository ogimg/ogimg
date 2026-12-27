'use client'

import {
  BookOpen,
  Briefcase,
  type LucideIcon,
  PenLine,
  Plus,
  Rocket,
  Sparkle,
} from 'lucide-react'
import { DesignPreview } from '@/components/design-preview'
import { Card } from '@/components/fields'
import { createDesign, resizeDesign } from '@/lib/editor/create'
import { fromTemplate } from '@/lib/editor/store'
import {
  type Template,
  templateGroups,
  templates,
} from '@/lib/editor/templates'
import { prepareDesign } from '@/lib/render'
import { playSound } from '@/lib/sound'
import { useEditor } from '../context'
import { SitesCard } from './sites-card'

const groupIcons: Record<Template['group'], LucideIcon> = {
  Launch: Rocket,
  Originals: Sparkle,
  Writing: PenLine,
  Portfolio: Briefcase,
  Docs: BookOpen,
}

export function TemplatesPanel({
  onPick,
  onUseSite,
}: {
  onPick?: () => void
  /** Hears which picture of a website is about to go on the canvas. */
  onUseSite?: (asset: string) => void
}) {
  const update = useEditor((state) => state.update)
  const select = useEditor((state) => state.select)

  /** Applying a template is an edit, so undo brings the old design back. */
  async function apply(template: Template) {
    const next = await prepareDesign(fromTemplate(template.design))
    playSound('add')
    select([])
    update((current) => {
      const fitted = resizeDesign(next, {
        width: current.width,
        height: current.height,
      })
      return {
        ...fitted,
        id: current.id,
        name: template.name,
        subject: current.subject && { ...current.subject, look: '' },
      }
    })
    onPick?.()
  }

  function clear() {
    playSound('add')
    select([])
    update((current) =>
      createDesign({
        id: current.id,
        width: current.width,
        height: current.height,
      }),
    )
    onPick?.()
  }

  return (
    <div className="grid gap-2.5">
      <button
        type="button"
        onClick={clear}
        className="pressable flex h-12 items-center justify-center gap-2 rounded-[18px] bg-panel font-medium text-[13px] shadow-panel hover:bg-tile"
      >
        <Plus className="size-4" /> Blank canvas
      </button>
      <SitesCard
        onUse={(asset) => {
          onUseSite?.(asset)
          onPick?.()
        }}
      />
      {templateGroups.map((group, index) => {
        const items = templates.filter((template) => template.group === group)
        return (
          <Card
            key={group}
            id={`templates-${group.toLowerCase()}`}
            title={group}
            icon={groupIcons[group]}
            summary={items.length}
            folded={index > 0}
          >
            {items.map((template) => (
              <button
                key={template.id}
                type="button"
                aria-label={`Use the ${template.name} template`}
                onClick={() => apply(template)}
                className="pressable overflow-hidden rounded-[15px] shadow-panel outline-2 outline-transparent outline-offset-2 transition-[outline-color,transform] duration-150 hover:outline-ink/70"
              >
                <DesignPreview design={template.design} width={500} />
              </button>
            ))}
          </Card>
        )
      })}
    </div>
  )
}
