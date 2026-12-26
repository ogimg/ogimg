import { ArrowRight, MoreHorizontal } from 'lucide-react'
import Link from 'next/link'
import { DesignPreview } from '@/components/design-preview'
import { Button } from '@/components/ui/button'
import { findTemplate } from '@/lib/editor/templates'

const rows = [
  { id: 'frequency', name: 'Podcast cover', when: 'Just now' },
  { id: 'swatchbook', name: 'Winter palette', when: '2 hours ago' },
  { id: 'altitude', name: 'Launch post', when: 'Yesterday' },
  { id: 'orbital', name: 'Deploy docs', when: 'Last week' },
]

/** What the projects page looks like after a few days of use. */
export function ProjectsDemo() {
  return (
    <div className="grid gap-1 rounded-[22px] bg-panel p-2 shadow-panel">
      {rows.map(({ id, name, when }) => {
        const template = findTemplate(id)
        return (
          <div
            key={id}
            className="flex items-center gap-3.5 rounded-2xl p-2 transition-colors duration-150 hover:bg-tile"
          >
            <span className="w-22 shrink-0 overflow-hidden rounded-[10px] shadow-panel">
              {template && (
                <DesignPreview design={template.design} width={220} label="" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-sm">{name}</span>
              <span className="text-[13px] text-muted-foreground">{when}</span>
            </span>
            <MoreHorizontal aria-hidden className="mr-1.5 size-4 text-faint" />
          </div>
        )
      })}
      <Button variant="tile" asChild className="group mt-1 h-11 rounded-2xl">
        <Link href="/projects">
          Open your projects
          <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
        </Link>
      </Button>
    </div>
  )
}
