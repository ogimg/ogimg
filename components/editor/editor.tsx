'use client'

import {
  Blocks,
  Layers,
  LayoutTemplate,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Logo } from '@/components/brand/logo'
import { type PanelTab, PanelTabs } from '@/components/fields'
import { useMediaQuery } from '@/hooks/use-media-query'
import { isBlank } from '@/lib/editor/create'
import type { Design } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { EditorProvider, useEditor, useEditorStore, useView } from './context'
import { PreviewDialog } from './dialogs/preview-dialog'
import { Dock } from './dock'
import { useExport } from './export/use-export'
import { Inspector } from './inspector/inspector'
import { LayerMenu } from './layer-menu'
import { loadInitialDesign } from './load-design'
import { PagePicker } from './page-picker'
import { LayersPanel } from './panels/layers-panel'
import { LooksPanel } from './panels/looks-panel'
import { PartsPanel } from './panels/parts-panel'
import { TemplatesPanel } from './panels/templates-panel'
import { pickFile } from './pick-file'
import { SizeMenu } from './stage/size-menu'
import { Stage } from './stage/stage'
import { BlankBoard } from './start/blank-board'
import { CaptureStatus, CaptureVeil } from './start/capture-veil'
import { DockHint } from './start/dock-hint'
import { StartCard } from './start/start-card'
import { TopBar } from './top-bar'
import { useCommands } from './use-commands'
import { useShortcuts } from './use-shortcuts'

/** A column of separate cards. What does not fit scrolls away softly. */
const Column = ({
  label,
  header,
  tab,
  className,
  children,
}: {
  label: string
  /** What is shown right now. Another one starts at its own top. */
  tab?: string
  header?: ReactNode
  className?: string
  children: ReactNode
}) => (
  <aside
    aria-label={label}
    className={cn('flex min-h-0 flex-col gap-2.5', className)}
  >
    {header}
    {/* Wider than the cards, so their shadows are not cut off. */}
    <div
      key={tab}
      className="card-scroll -mx-3 -my-2.5 min-h-0 flex-1 px-3 py-2.5"
    >
      {children}
    </div>
  </aside>
)

type LeftTab = 'looks' | 'templates' | 'parts' | 'layers'

const leftTabs: PanelTab<LeftTab>[] = [
  { value: 'looks', label: 'Looks', icon: Sparkles },
  { value: 'templates', label: 'Templates', icon: LayoutTemplate },
  { value: 'parts', label: 'Components', icon: Blocks },
  { value: 'layers', label: 'Layers', icon: Layers },
]

/** Looks only exist once there is a picture. */
const tabsFor = (withLooks: boolean) =>
  withLooks ? leftTabs : leftTabs.slice(1)

/** Room for the dock at the bottom, the size on top, and air all around. */
// The pattern of the table is moved by half the difference of top and bottom,
// so its middle is the middle of the canvas.
const stageInset = { x: 44, top: 44, bottom: 84 }
const narrowInset = { x: 24, top: 72, bottom: 84 }

function Workspace({ link }: { link: string }) {
  const store = useEditorStore()
  const commands = useCommands()
  const hasSelection = useEditor((state) => state.selection.length > 0)
  const blank = useEditor((state) => isBlank(state.design))
  const capturing = useEditor((state) => state.capturing !== null)
  const lockView = useView((state) => state.lock)
  const subject = useEditor((state) => state.design.subject)
  const wide = useMediaQuery('(min-width: 1024px)')
  /** The size of the canvas is in the top bar, not above the canvas. */
  const roomy = useMediaQuery('(min-width: 1280px)')
  const [left, setLeft] = useState<LeftTab>(subject ? 'looks' : 'templates')
  const [leftOpen, setLeftOpen] = useState(true)
  const [mobile, setMobile] = useState<'edit' | LeftTab>('edit')
  /** Whether the person is typing a link, on the canvas or in the dock. */
  const [linking, setLinking] = useState(false)
  const [branding, setBranding] = useState(false)
  const output = useExport()
  /** Whether the export options are open. */
  const [choosing, setChoosing] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [dropping, setDropping] = useState(false)

  const pickImage = useCallback(
    () => pickFile((file) => commands.importFiles([file])),
    [commands],
  )
  const chooseFormat = useCallback(() => setChoosing(true), [])
  const askForLink = useCallback(() => setLinking(true), [])
  const askForLogo = useCallback(() => setBranding(true), [])

  // There is nothing to look at from closer by until something is on it.
  useLayoutEffect(() => lockView(blank), [blank, lockView])

  // A new picture brings new looks, so show them. Without one the tab is gone.
  const picture = subject?.asset
  /** Picked from the templates, where the person is still looking around. */
  const browsed = useRef('')
  useEffect(() => {
    setLinking(false)
    if (picture && picture === browsed.current) return
    setLeft(picture ? 'looks' : 'templates')
    setMobile((tab) => (picture ? 'looks' : tab === 'looks' ? 'edit' : tab))
  }, [picture])
  const markBrowsed = useCallback((asset: string) => {
    browsed.current = asset
  }, [])

  const opened = useRef(false)
  useEffect(() => {
    if (!link || opened.current) return
    opened.current = true
    void commands.addWebsite(link)
  }, [link, commands])
  useShortcuts({
    commands,
    enabled: !previewing,
    onExport: output.download,
    onCopyImage: output.copy,
    onChooseFormat: chooseFormat,
    onPickImage: pickImage,
    onPickLogo: askForLogo,
    onAskForLink: askForLink,
  })

  return (
    <main
      className="flex h-dvh flex-col gap-2.5 overflow-hidden bg-workbench p-2.5 md:gap-3 md:p-3"
      onDragOver={(event) => {
        const { types } = event.dataTransfer
        if (!types.includes('Files') && !types.includes('text/uri-list')) return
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
        commands.drop(event.dataTransfer)
      }}
    >
      <h1 className="sr-only">ogimg editor</h1>
      <TopBar
        leftOpen={leftOpen}
        onToggleLeft={() => setLeftOpen(!leftOpen)}
        onPreview={() => setPreviewing(true)}
        output={output}
        choosing={choosing}
        onChoosingChange={setChoosing}
      />

      <div className="flex min-h-0 flex-1 gap-3 max-lg:flex-col max-lg:gap-2.5">
        {wide && leftOpen && (
          <Column
            label="Templates, components and layers"
            tab={left}
            className="focus-in w-[272px] shrink-0"
            header={
              <PanelTabs
                label="Left panel"
                value={left}
                tabs={tabsFor(Boolean(subject))}
                onChange={setLeft}
              />
            }
          >
            {left === 'looks' && subject && <LooksPanel subject={subject} />}
            {left === 'templates' && <TemplatesPanel onUseSite={markBrowsed} />}
            {left === 'parts' && <PartsPanel />}
            {left === 'layers' && <LayersPanel />}
          </Column>
        )}

        <div className="@container/stage relative min-h-0 min-w-0 flex-1 max-lg:min-h-[36dvh]">
          <LayerMenu commands={commands}>
            <div className="absolute inset-0">
              <Stage
                inset={roomy ? stageInset : narrowInset}
                className="pixels stage-well focus-in size-full rounded-[26px] [--i:1] [--sheet-y:-6px] xl:[--sheet-y:-20px]"
                board={
                  <>
                    {blank && <BlankBoard />}
                    <CaptureVeil />
                  </>
                }
              >
                {blank && !capturing && (
                  <StartCard
                    linking={linking}
                    onLinkingChange={setLinking}
                    onPickImage={pickImage}
                  />
                )}
                <CaptureStatus />
              </Stage>
            </div>
          </LayerMenu>
          {dropping && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-[26px] border-2 border-ink border-dashed bg-ink/8">
              <span className="rounded-full bg-panel px-5 py-3 font-medium text-sm shadow-float">
                Drop to add it
              </span>
            </div>
          )}
          <div className="focus-in pointer-events-none absolute inset-x-0 top-3 flex justify-center [--i:3] xl:hidden">
            <div className="pointer-events-auto">
              <SizeMenu />
            </div>
          </div>
          <div className="focus-in pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center px-3 [--i:3]">
            {blank && !capturing && <DockHint />}
            <div className="pointer-events-auto max-w-full">
              <Dock
                onPickImage={pickImage}
                branding={branding}
                onBrandingChange={setBranding}
                linking={linking && !blank}
                onLinkingChange={setLinking}
              />
            </div>
          </div>
        </div>

        {wide ? (
          <Column
            label="Settings"
            className="focus-in w-[304px] shrink-0 [--i:2]"
          >
            <Inspector />
          </Column>
        ) : (
          <Column
            label="Editing tools"
            tab={mobile}
            className="h-[42dvh] shrink-0"
            header={
              <PanelTabs
                label="Panel"
                value={mobile}
                tabs={[
                  {
                    value: 'edit',
                    label: hasSelection ? 'Layer' : 'Canvas',
                    icon: SlidersHorizontal,
                  },
                  ...tabsFor(Boolean(subject)),
                ]}
                onChange={setMobile}
              />
            }
          >
            {mobile === 'edit' && <Inspector />}
            {mobile === 'looks' && subject && <LooksPanel subject={subject} />}
            {mobile === 'templates' && (
              <TemplatesPanel
                onPick={() => setMobile('edit')}
                onUseSite={markBrowsed}
              />
            )}
            {mobile === 'parts' && (
              <PartsPanel onPick={() => setMobile('edit')} />
            )}
            {mobile === 'layers' && <LayersPanel />}
          </Column>
        )}
      </div>

      <PagePicker />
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
      <div className="pane h-14 w-[272px] max-lg:hidden" />
      <div className="pixels stage-well relative flex-1 rounded-[26px] [--sheet-y:-6px] xl:[--sheet-y:-20px]" />
      <div className="pane h-14 w-[304px] max-lg:hidden" />
    </div>
  </main>
)

export function Editor() {
  const [initial, setInitial] = useState<{
    design: Design
    link: string
  } | null>(null)
  useEffect(() => {
    let current = true
    loadInitialDesign().then((next) => {
      if (!current) return
      setInitial(next)
      // A reload should resume the edited design, not start this one again.
      if (window.location.search)
        window.history.replaceState(null, '', window.location.pathname)
    })
    return () => {
      current = false
    }
  }, [])

  if (!initial) return <Loading />
  return (
    <EditorProvider design={initial.design}>
      <Workspace link={initial.link} />
    </EditorProvider>
  )
}
