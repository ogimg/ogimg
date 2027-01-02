'use client'

import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/components/brand/logo'
import { LogoMenu } from '@/components/brand/logo-menu'
import { DraftingSheet } from '@/components/drafting-sheet'
import { Segmented } from '@/components/fields'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/menu'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { CoverStack } from './cover-stack'
import { ProjectCard, ProjectRow } from './project-item'
import { type Projects, type SortKey, useProjects } from './use-projects'

const newProject = '/editor?new'

type View = 'grid' | 'list'
const viewKey = 'ogimg:projects-view'

const sorts: { key: SortKey; label: string }[] = [
  { key: 'updatedAt', label: 'Last edited' },
  { key: 'createdAt', label: 'Created' },
  { key: 'name', label: 'Name' },
]

function SearchField({ projects }: { projects: Projects }) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const typing = (event.target as HTMLElement).matches('input, textarea')
      if (event.key !== '/' || typing) return
      event.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
  return (
    <label className="flex h-10 min-w-0 cursor-text items-center gap-2.5 rounded-[13px] bg-panel px-3.5 shadow-panel outline-2 outline-transparent transition-[outline-color] duration-150 focus-within:outline-ink md:w-60">
      <Search aria-hidden className="size-4 shrink-0 text-faint" />
      <input
        ref={input}
        type="search"
        aria-label="Search projects"
        placeholder="Search"
        value={projects.query}
        onChange={(event) => projects.setQuery(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-faint max-md:text-base [&::-webkit-search-cancel-button]:hidden"
      />
      <kbd className="rounded-md bg-tile px-1.5 py-0.5 text-faint text-xs max-md:hidden">
        /
      </kbd>
    </label>
  )
}

function SortMenu({ projects }: { projects: Projects }) {
  const { sort, setSort } = projects
  const Arrow = sort.down ? ArrowDown : ArrowUp
  return (
    <div className="flex items-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="pr-2">
            {sorts.find(({ key }) => key === sort.key)?.label}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {sorts.map(({ key, label }) => (
            <DropdownMenuItem
              key={key}
              onSelect={() => setSort({ key, down: key !== 'name' })}
            >
              <Check className={cn(sort.key !== key && 'opacity-0')} /> {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Reverse the order"
        onClick={() => {
          setSort({ ...sort, down: !sort.down })
          playSound('toggle')
        }}
      >
        <Arrow />
      </Button>
    </div>
  )
}

/** Sorting, or what to do with the projects that are selected. */
function Toolbar({
  projects,
  view,
  onViewChange,
}: {
  projects: Projects
  view: View
  onViewChange: (view: View) => void
}) {
  const { shown, selected, select } = projects
  const ids = [...selected]
  const all = shown.length > 0 && shown.every(({ id }) => selected.has(id))
  return (
    <div className="flex h-11 items-center gap-1">
      <div className="mr-1 flex cursor-pointer items-center gap-2.5 text-sm">
        <Checkbox
          id="select-all"
          checked={all ? true : ids.length ? 'indeterminate' : false}
          onCheckedChange={() => select(all ? [] : shown.map(({ id }) => id))}
        />
        <label
          htmlFor="select-all"
          className={cn(
            'cursor-pointer text-muted-foreground',
            ids.length > 0 && 'text-foreground tabular-nums',
          )}
        >
          {ids.length ? `${ids.length} selected` : 'Select all'}
        </label>
      </div>
      <span className="mx-1.5 h-5 w-px bg-hairline" />
      {ids.length ? (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => projects.duplicate(ids)}
          >
            <Copy /> <span className="max-sm:hidden">Duplicate</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-danger hover:bg-danger/10 hover:text-danger"
            onClick={() => projects.remove(ids)}
          >
            <Trash2 /> <span className="max-sm:hidden">Delete</span>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Clear selection"
            onClick={() => select([])}
          >
            <X />
          </Button>
        </>
      ) : (
        <SortMenu projects={projects} />
      )}
      <Segmented<View>
        label="View"
        value={view}
        options={[
          { value: 'grid', label: <LayoutGrid />, title: 'Grid' },
          { value: 'list', label: <List />, title: 'List' },
        ]}
        onChange={onViewChange}
        className="ml-auto h-10 w-24 bg-tile-strong/60"
      />
    </div>
  )
}

const NewCard = () => (
  <li className="min-w-0">
    <Link
      href={newProject}
      className="pressable group relative grid aspect-40/21 [--sheet-y:48px] place-items-center overflow-hidden rounded-[20px] shadow-panel outline-2 outline-transparent outline-offset-0 transition-[outline-color,transform] duration-150 hover:outline-ink/50"
    >
      <DraftingSheet />
      <span className="relative grid size-13 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-200 ease-out group-hover:scale-108">
        <Plus className="size-5.5" />
      </span>
    </Link>
    <p className="mt-3 pl-1 font-medium text-sm">New project</p>
  </li>
)

const Empty = () => (
  <div className="focus-in relative grid min-h-[480px] flex-1 place-items-center overflow-hidden rounded-[30px] shadow-panel">
    <DraftingSheet />
    <div className="group/stack relative m-5 grid max-w-sm justify-items-center rounded-[34px] bg-panel p-8 pt-11 text-center shadow-float">
      <CoverStack className="mb-9" />
      <h2 className="font-display font-medium text-2xl tracking-[-0.035em]">
        Nothing saved yet
      </h2>
      <p className="mt-2.5 text-balance text-[15px] text-muted-foreground leading-relaxed">
        Paste a link, drop a picture or start from a template. Every design you
        make is kept here, in this browser.
      </p>
      <Button variant="primary" size="lg" asChild className="mt-6">
        <Link href={newProject}>
          <Plus /> New project
        </Link>
      </Button>
    </div>
  </div>
)

export function ProjectsPage() {
  const projects = useProjects()
  const { saved, shown, query, selected } = projects
  const [view, setView] = useState<View>('grid')

  useEffect(() => {
    try {
      if (localStorage.getItem(viewKey) === 'list') setView('list')
    } catch {
      // Without storage the page simply opens as a grid.
    }
  }, [])

  function changeView(next: View) {
    setView(next)
    try {
      localStorage.setItem(viewKey, next)
    } catch {
      // The choice still holds for this visit.
    }
  }

  useEffect(() => {
    if (!selected.size) return
    function onKeyDown(event: KeyboardEvent) {
      if ((event.target as HTMLElement).matches('input[type="search"]')) return
      if (event.key === 'Escape') projects.select([])
      if (event.key === 'Backspace' || event.key === 'Delete')
        void projects.remove([...selected])
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selected, projects])

  return (
    <div className="flex min-h-dvh flex-col bg-workbench">
      <header className="sticky top-0 z-30 bg-workbench/85 backdrop-blur-xl">
        <div className="flex h-[68px] items-center gap-2 px-4 md:px-8">
          <LogoMenu>
            <Link
              href="/"
              aria-label="ogimg home"
              className="pressable rounded-xl py-1.5 pr-1.5"
            >
              <Logo />
            </Link>
          </LogoMenu>
          <span
            aria-hidden
            className="mx-1 h-5 w-px bg-hairline max-md:hidden"
          />
          <h1 className="font-medium text-sm max-md:sr-only">
            Projects
            {saved && saved.length > 0 && (
              <span className="ml-2 text-faint tabular-nums">
                {saved.length}
              </span>
            )}
          </h1>
          <div className="ml-auto flex min-w-0 items-center gap-2">
            <span className="contents max-md:hidden">
              <SearchField projects={projects} />
            </span>
            <ThemeToggle />
            <Button variant="primary" asChild>
              <Link href={newProject}>
                <Plus /> <span>New</span>
                <span className="-ml-1 max-md:hidden">project</span>
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main
        className={cn(
          'flex flex-1 flex-col px-4 pt-1 md:px-8',
          // An empty page is one board, from the header to the bottom edge.
          saved?.length === 0 ? 'pb-4 md:pb-8' : 'pb-24',
        )}
      >
        {saved === null ? null : saved.length === 0 ? (
          <Empty />
        ) : (
          <div className="grid gap-5">
            <div className="md:hidden">
              <SearchField projects={projects} />
            </div>
            <Toolbar
              projects={projects}
              view={view}
              onViewChange={changeView}
            />
            {shown.length === 0 ? (
              <p className="py-24 text-center text-muted-foreground">
                No project is called “{query.trim()}”.
              </p>
            ) : view === 'grid' ? (
              <ul className="focus-in grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-x-5 gap-y-7">
                {!query && <NewCard />}
                {shown.map((item) => (
                  <ProjectCard key={item.id} item={item} projects={projects} />
                ))}
              </ul>
            ) : (
              <ul className="focus-in grid gap-1 rounded-[26px] bg-panel p-2 shadow-panel">
                {shown.map((item) => (
                  <ProjectRow key={item.id} item={item} projects={projects} />
                ))}
              </ul>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
