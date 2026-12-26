'use client'

import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Segmented } from '@/components/fields'
import {
  type TemplateGroup,
  templateGroups,
  templates,
} from '@/lib/editor/templates'

type Filter = 'All' | TemplateGroup

export function TemplateGallery() {
  const [filter, setFilter] = useState<Filter>('All')
  const shown = templates.filter(
    (template) => filter === 'All' || template.group === filter,
  )
  return (
    <div className="px-4 md:px-10">
      <div className="mx-auto mb-10 max-w-[520px]">
        <Segmented
          label="Template type"
          value={filter}
          options={(['All', ...templateGroups] as Filter[]).map((value) => ({
            value,
            label: value,
          }))}
          onChange={setFilter}
        />
      </div>
      <ul className="grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((template) => (
          <li key={template.id}>
            <Link
              href={`/editor?template=${template.id}`}
              className="group block"
            >
              <span className="pressable block overflow-hidden rounded-[18px] shadow-panel outline-2 outline-transparent outline-offset-[3px] transition-[outline-color] duration-150 group-hover:outline-ink">
                <DesignPreview design={template.design} width={720} />
              </span>
              <span className="mt-3 flex items-center justify-between px-1 text-sm">
                <span className="font-medium">{template.name}</span>
                <span className="flex items-center gap-1 text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
                  Edit
                  <ArrowUpRight className="size-3.5 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
