'use client'

import { Plus } from 'lucide-react'
import { DesignPreview } from '@/components/design-preview'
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

export function TemplatesPanel({ onPick }: { onPick?: () => void }) {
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
    <div className="grid gap-5 p-3 pt-1">
      <button
        type="button"
        onClick={clear}
        className="pressable flex h-11 items-center justify-center gap-2 rounded-[14px] bg-tile font-medium text-[13px] hover:bg-tile-strong"
      >
        <Plus className="size-4" /> Blank canvas
      </button>
      {templateGroups.map((group) => (
        <section key={group} className="grid gap-2.5">
          <h3 className="px-1 text-muted-foreground text-xs">{group}</h3>
          {templates
            .filter((template) => template.group === group)
            .map((template) => (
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
        </section>
      ))}
    </div>
  )
}
