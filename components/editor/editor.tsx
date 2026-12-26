'use client'

import {
  Copy,
  Eye,
  Layers,
  LayoutTemplate,
  Lock,
  type LucideIcon,
  MoveDown,
  MoveUp,
  PanelLeft,
  Redo2,
  SlidersHorizontal,
  Trash2,
  Undo2,
  Unlock,
} from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { Logo, LogoMark } from '@/components/brand/logo'
import { Segmented } from '@/components/fields'
import { SoundToggle, ThemeToggle } from '@/components/theme/preferences'
import { Button } from '@/components/ui/button'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/menu'
import { Tooltip } from '@/components/ui/tooltip'
import { useMediaQuery } from '@/hooks/use-media-query'
import type { Design } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { EditorProvider, useEditor, useEditorStore } from './context'
import { DesignsMenu } from './dialogs/designs-menu'
import { ExportMenu } from './dialogs/export-menu'
import { PreviewDialog } from './dialogs/preview-dialog'
import { Dock } from './dock'
import { Inspector } from './inspector/inspector'
import { loadInitialDesign } from './load-design'
import { LayersPanel } from './panels/layers-panel'
import { TemplatesPanel } from './panels/templates-panel'
import { pickFile } from './pick-file'
import { Stage } from './stage/stage'
import { useAutosave } from './use-autosave'
import { type Commands, useCommands } from './use-commands'
import { useShortcuts } from './use-shortcuts'

const Panel = ({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) => (
  <aside
    aria-label={label}
    className={cn(
      'flex min-h-0 flex-col overflow-hidden rounded-[26px] bg-panel shadow-panel',
      className,
    )}
  >
    {children}
  </aside>
)

const tabLabel = (Icon: LucideIcon, text: string) => (
  <>
    <Icon /> {text}
  </>
)

function TopBar({
  leftOpen,
  onToggleLeft,
  exporting,
  setExporting,
  onPreview,
}: {
  leftOpen: boolean
  onToggleLeft: () => void
  exporting: boolean
  setExporting: (open: boolean) => void
  onPreview: () => void
}) {
  const undo = useEditor((state) => state.undo)
  const redo = useEditor((state) => state.redo)
  const canUndo = useEditor((state) => state.history.past.length > 0)
  const canRedo = useEditor((state) => state.history.future.length > 0)
  const saving = useAutosave()

  return (
    <header className="flex h-10 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1 md:gap-2">
        <Tooltip label="Back to home" side="bottom">
          <Link
            href="/"
            aria-label="ogimg home"
            className="pressable rounded-xl px-1.5 py-1.5"
          >
            <Logo className="max-md:hidden" />
            <LogoMark className="md:hidden" />
          </Link>
        </Tooltip>
        <span className="mx-1 h-5 w-px bg-hairline max-md:hidden" />
        <Tooltip
          label={leftOpen ? 'Hide left panel' : 'Show left panel'}
          side="bottom"
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle left panel"
            aria-pressed={leftOpen}
            onClick={onToggleLeft}
            className="max-lg:hidden"
          >
            <PanelLeft />
          </Button>
        </Tooltip>
        <DesignsMenu />
        <output
          className={cn(
            'text-faint text-xs max-xl:hidden',
            saving === 'failed' && 'text-danger',
          )}
        >
          {saving === 'failed'
            ? 'Not saved. Export before you close this tab.'
            : saving === 'saving'
              ? 'Saving'
              : 'Saved'}
        </output>
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        <Tooltip label="Undo" keys="⌘ Z" side="bottom">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Undo"
            disabled={!canUndo}
            onClick={undo}
          >
            <Undo2 />
          </Button>
        </Tooltip>
        <Tooltip label="Redo" keys="⇧ ⌘ Z" side="bottom">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Redo"
            disabled={!canRedo}
            onClick={redo}
          >
            <Redo2 />
          </Button>
        </Tooltip>
        <span className="mx-1.5 h-5 w-px bg-hairline max-md:hidden" />
        <span className="contents max-md:hidden">
          <SoundToggle />
        </span>
        <ThemeToggle />
        <Button
          variant="secondary"
          onClick={onPreview}
          aria-label="Preview"
          className="mx-1.5 max-md:hidden"
        >
          <Eye /> Preview
        </Button>
        <ExportMenu open={exporting} onOpenChange={setExporting} />
      </div>
    </header>
  )
}

function LayerMenu({
  commands,
  children,
}: {
  commands: Commands
  children: ReactNode
}) {
  const store = useEditorStore()
  const selection = useEditor((state) => state.selection)
  const locked = useEditor((state) =>
    state.design.layers.some((l) => state.selection.includes(l.id) && l.locked),
  )
  const none = selection.length === 0
  const reorder = (to: 'front' | 'forward' | 'backward' | 'back') => () =>
    store.getState().reorder(selection, to)
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem
          disabled={none}
          onSelect={commands.duplicate}
          keys="⌘ D"
        >
          <Copy /> Duplicate
        </ContextMenuItem>
        <ContextMenuItem
          disabled={none}
          onSelect={() =>
            store.getState().updateLayers(selection, { locked: !locked })
          }
        >
          {locked ? <Unlock /> : <Lock />} {locked ? 'Unlock' : 'Lock'}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem
          disabled={none}
          onSelect={reorder('front')}
          keys="⇧ ⌘ ]"
        >
          <MoveUp /> Bring to front
        </ContextMenuItem>
        <ContextMenuItem
          disabled={none}
          onSelect={reorder('back')}
          keys="⇧ ⌘ ["
        >
          <MoveDown /> Send to back
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem
          disabled={none}
          danger
          onSelect={commands.remove}
          keys="⌫"
        >
          <Trash2 /> Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function Workspace() {
  const store = useEditorStore()
  const commands = useCommands()
  const hasSelection = useEditor((state) => state.selection.length > 0)
  const empty = useEditor((state) => state.design.layers.length === 0)
  const wide = useMediaQuery('(min-width: 1024px)')
  const [left, setLeft] = useState<'templates' | 'layers'>('templates')
  const [leftOpen, setLeftOpen] = useState(true)
  const [mobile, setMobile] = useState<'edit' | 'templates' | 'layers'>('edit')
  const [exporting, setExporting] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [dropping, setDropping] = useState(false)

  const pickImage = useCallback(
    () => pickFile((file) => commands.importFiles([file])),
    [commands],
  )
  const openExport = useCallback(() => setExporting(true), [])
  useShortcuts({
    commands,
    enabled: !previewing,
    onExport: openExport,
    onPickImage: pickImage,
  })

  return (
    <main
      className="flex h-dvh flex-col gap-2.5 overflow-hidden bg-workbench p-2.5 md:gap-3 md:p-3"
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes('Files')) return
        event.preventDefault()
        setDropping(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setDropping(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setDropping(false)
        void commands.importFiles(event.dataTransfer.files)
      }}
    >
      <h1 className="sr-only">ogimg editor</h1>
      <TopBar
        leftOpen={leftOpen}
        onToggleLeft={() => setLeftOpen(!leftOpen)}
        exporting={exporting}
        setExporting={setExporting}
        onPreview={() => setPreviewing(true)}
      />

      <div className="flex min-h-0 flex-1 gap-3 max-lg:flex-col max-lg:gap-2.5">
        {wide && leftOpen && (
          <Panel
            label="Templates and layers"
            className="focus-in w-[264px] shrink-0"
          >
            <div className="p-2.5">
              <Segmented
                label="Left panel"
                value={left}
                options={[
                  {
                    value: 'templates',
                    label: tabLabel(LayoutTemplate, 'Templates'),
                  },
                  { value: 'layers', label: tabLabel(Layers, 'Layers') },
                ]}
                onChange={setLeft}
              />
            </div>
            <div className="scroll-area min-h-0 flex-1">
              {left === 'templates' ? <TemplatesPanel /> : <LayersPanel />}
            </div>
          </Panel>
        )}

        <div className="relative min-h-0 min-w-0 flex-1 max-lg:min-h-[34dvh]">
          <LayerMenu commands={commands}>
            <div className="absolute inset-0">
              <Stage
                inset={{ x: 20, top: 12, bottom: 84 }}
                className="focus-in size-full rounded-[26px] [--i:1]"
              >
                {empty && (
                  <div
                    data-stage-ui
                    className="-translate-x-1/2 -translate-y-1/2 absolute top-[calc(50%-36px)] left-1/2 grid w-60 gap-2 rounded-[24px] bg-panel p-2.5 shadow-float"
                  >
                    <Button
                      variant="primary"
                      className="h-11 rounded-[15px]"
                      onClick={pickImage}
                    >
                      Add an image
                    </Button>
                    <Button
                      variant="tile"
                      className="h-11 rounded-[15px]"
                      onClick={() => commands.addText()}
                    >
                      Add text
                    </Button>
                    <Button
                      variant="tile"
                      className="h-11 rounded-[15px]"
                      onClick={commands.addSample}
                    >
                      Try a demo screenshot
                    </Button>
                  </div>
                )}
              </Stage>
            </div>
          </LayerMenu>
          {dropping && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-[26px] border-2 border-ink border-dashed bg-ink/8">
              <span className="rounded-full bg-panel px-5 py-3 font-medium text-sm shadow-float">
                Drop to add the image
              </span>
            </div>
          )}
          <div className="focus-in pointer-events-none absolute inset-x-0 bottom-2 flex justify-center px-1 [--i:3]">
            <div className="pointer-events-auto max-w-full">
              <Dock onPickImage={pickImage} />
            </div>
          </div>
        </div>

        {wide ? (
          <Panel
            label="Settings"
            className="focus-in w-[304px] shrink-0 [--i:2]"
          >
            <div className="scroll-area min-h-0 flex-1">
              <Inspector />
            </div>
          </Panel>
        ) : (
          <Panel label="Editing tools" className="h-[42dvh] shrink-0">
            <div className="p-2">
              <Segmented
                label="Panel"
                value={mobile}
                options={[
                  {
                    value: 'edit',
                    label: tabLabel(
                      SlidersHorizontal,
                      hasSelection ? 'Layer' : 'Canvas',
                    ),
                  },
                  {
                    value: 'templates',
                    label: tabLabel(LayoutTemplate, 'Templates'),
                  },
                  { value: 'layers', label: tabLabel(Layers, 'Layers') },
                ]}
                onChange={setMobile}
              />
            </div>
            <div className="scroll-area min-h-0 flex-1">
              {mobile === 'edit' && <Inspector />}
              {mobile === 'templates' && (
                <TemplatesPanel onPick={() => setMobile('edit')} />
              )}
              {mobile === 'layers' && <LayersPanel />}
            </div>
          </Panel>
        )}
      </div>

      <PreviewDialog
        open={previewing}
        onOpenChange={(open) => {
          if (open) store.getState().select([])
          setPreviewing(open)
        }}
      />
    </main>
  )
}

/** Holds the layout while the saved design loads, so nothing jumps. */
const Loading = () => (
  <main
    aria-busy
    aria-label="Opening the editor"
    className="flex h-dvh flex-col gap-3 bg-workbench p-3"
  >
    <div className="flex h-10 items-center px-1.5">
      <Logo />
    </div>
    <div className="flex min-h-0 flex-1 gap-3">
      <div className="w-[264px] rounded-[26px] bg-panel shadow-panel max-lg:hidden" />
      <div className="flex-1" />
      <div className="w-[304px] rounded-[26px] bg-panel shadow-panel max-lg:hidden" />
    </div>
  </main>
)

export function Editor() {
  const [design, setDesign] = useState<Design | null>(null)
  useEffect(() => {
    let current = true
    loadInitialDesign().then((next) => current && setDesign(next))
    return () => {
      current = false
    }
  }, [])

  if (!design) return <Loading />
  return (
    <EditorProvider design={design}>
      <Workspace />
    </EditorProvider>
  )
}
