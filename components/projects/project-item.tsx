'use client'

import {
  Copy,
  Download,
  MoreHorizontal,
  PencilLine,
  SquarePen,
  Trash2,
} from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/menu'
import type { SavedDesign } from '@/lib/editor/storage'
import { age } from '@/lib/time'
import { cn } from '@/lib/utils'
import type { Projects } from './use-projects'

type ItemProps = { item: SavedDesign; projects: Projects }

const address = ({ id }: SavedDesign) => `/editor?design=${id}`

function ItemMenu({
  item,
  projects,
  onRename,
}: ItemProps & { onRename: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Options for ${item.design.name}`}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      {/* Renaming moves focus into the name, so the menu must not take it back. */}
      <DropdownMenuContent
        align="end"
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <DropdownMenuItem asChild>
          <Link href={address(item)}>
            <SquarePen /> Open
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onRename}>
          <PencilLine /> Rename
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => projects.duplicate([item.id])}>
          <Copy /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => projects.download(item)}>
          <Download /> Download PNG
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem danger onSelect={() => projects.remove([item.id])}>
          <Trash2 /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ItemName({
  item,
  projects,
  renaming,
  onDone,
}: ItemProps & { renaming: boolean; onDone: () => void }) {
  const { name } = item.design
  if (!renaming)
    return (
      <Link
        href={address(item)}
        className="block truncate rounded-md font-medium text-sm"
      >
        {name}
      </Link>
    )
  return (
    <input
      // biome-ignore lint/a11y/noAutofocus: the person just asked to rename.
      autoFocus
      aria-label="Project name"
      defaultValue={name}
      onFocus={(event) => event.currentTarget.select()}
      onBlur={(event) => {
        void projects.rename(item, event.target.value)
        onDone()
      }}
      onKeyDown={(event) => {
        event.stopPropagation()
        if (event.key === 'Enter') event.currentTarget.blur()
        if (event.key === 'Escape') {
          event.currentTarget.value = name
          event.currentTarget.blur()
        }
      }}
      className="-mx-2 -my-1 w-[calc(100%+16px)] rounded-lg bg-tile-strong px-2 py-1 font-medium text-sm outline-offset-0"
    />
  )
}

export function ProjectCard({ item, projects }: ItemProps) {
  const [renaming, setRenaming] = useState(false)
  const { design, id, updatedAt } = item
  const chosen = projects.selected.has(id)
  return (
    <li className="group/card relative min-w-0">
      <Link
        href={address(item)}
        aria-label={`Open ${design.name}`}
        className={cn(
          'pressable grid aspect-[1200/760] place-items-center overflow-hidden rounded-[22px] bg-panel p-4 shadow-panel outline-2 outline-transparent outline-offset-2 transition-[outline-color,transform] duration-150 hover:outline-ink/50',
          chosen && 'outline-ink hover:outline-ink',
        )}
      >
        <DesignPreview
          design={design}
          width={640}
          label=""
          className="!w-auto max-h-full max-w-full rounded-[10px] shadow-panel"
        />
      </Link>
      <Checkbox
        aria-label={`Select ${design.name}`}
        checked={chosen}
        onCheckedChange={() => projects.toggle(id)}
        className={cn(
          'absolute top-3 left-3 opacity-0 transition-opacity focus-visible:opacity-100 group-hover/card:opacity-100 max-md:opacity-100',
          projects.selected.size > 0 && 'opacity-100',
        )}
      />
      <div className="mt-3 flex items-start gap-2 pl-1">
        <div className="min-w-0 flex-1">
          <ItemName
            item={item}
            projects={projects}
            renaming={renaming}
            onDone={() => setRenaming(false)}
          />
          <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
            {age(updatedAt)}
            <span className="text-faint">
              {'  '}
              {Math.round(design.width)} × {Math.round(design.height)}
            </span>
          </p>
        </div>
        <ItemMenu
          item={item}
          projects={projects}
          onRename={() => setRenaming(true)}
        />
      </div>
    </li>
  )
}

export function ProjectRow({ item, projects }: ItemProps) {
  const [renaming, setRenaming] = useState(false)
  const { design, id, createdAt, updatedAt } = item
  const chosen = projects.selected.has(id)
  return (
    <li
      className={cn(
        'flex items-center gap-4 rounded-[18px] px-3 py-2.5 transition-colors duration-150 hover:bg-tile/70',
        chosen && 'bg-ink-soft hover:bg-ink-soft',
      )}
    >
      <Checkbox
        aria-label={`Select ${design.name}`}
        checked={chosen}
        onCheckedChange={() => projects.toggle(id)}
      />
      <Link
        href={address(item)}
        tabIndex={-1}
        aria-hidden
        className="grid h-14 w-24 shrink-0 place-items-center overflow-hidden"
      >
        <DesignPreview
          design={design}
          width={240}
          label=""
          className="!w-auto max-h-full max-w-full rounded-[8px] shadow-panel"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <ItemName
          item={item}
          projects={projects}
          renaming={renaming}
          onDone={() => setRenaming(false)}
        />
        <p className="truncate text-[13px] text-muted-foreground md:hidden">
          {age(updatedAt)}
        </p>
      </div>
      <span className="w-28 text-[13px] text-muted-foreground tabular-nums max-md:hidden">
        {Math.round(design.width)} × {Math.round(design.height)}
      </span>
      <span className="w-32 text-[13px] text-muted-foreground max-lg:hidden">
        {age(createdAt)}
      </span>
      <span className="w-32 text-[13px] text-muted-foreground max-md:hidden">
        {age(updatedAt)}
      </span>
      <ItemMenu
        item={item}
        projects={projects}
        onRename={() => setRenaming(true)}
      />
    </li>
  )
}
