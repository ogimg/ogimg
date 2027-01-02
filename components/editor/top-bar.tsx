'use client'

import { Eraser, Eye, Redo2, Undo2 } from 'lucide-react'
import Link from 'next/link'
import { Logo, LogoMark } from '@/components/brand/logo'
import { LogoMenu } from '@/components/brand/logo-menu'
import { SoundMenu } from '@/components/theme/sound-menu'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { isBlank } from '@/lib/editor/create'
import { cn } from '@/lib/utils'
import { useEditor } from './context'
import { DesignsMenu } from './dialogs/designs-menu'
import { ExportButton } from './export/export-button'
import type { Export } from './export/use-export'
import { SizeMenu } from './stage/size-menu'
import { useAutosave } from './use-autosave'
import { useCommands } from './use-commands'

function SaveStatus() {
  const saving = useAutosave()
  return (
    <output
      className={cn(
        'whitespace-nowrap text-xs',
        // Good news can hide on a small screen. Bad news cannot.
        saving === 'failed' ? 'text-danger' : 'text-faint max-xl:hidden',
      )}
    >
      {saving === 'failed' ? (
        <>
          Not saved
          <span className="max-xl:sr-only">
            . Export before you close this tab.
          </span>
        </>
      ) : saving === 'saving' ? (
        'Saving'
      ) : (
        'Saved'
      )}
    </output>
  )
}

/** The left panel in small. Its bar slides to the other side when it closes. */
const DrawerIcon = ({ open }: { open: boolean }) => (
  // biome-ignore lint/a11y/noSvgWithoutTitle: it is hidden, and the button has a name.
  <svg aria-hidden viewBox="0 0 24 24" fill="none">
    <rect
      x="1.25"
      y="1.25"
      width="21.5"
      height="21.5"
      rx="3.75"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <rect
      x="5.5"
      y="5.5"
      width="5"
      height="13"
      rx="2"
      fill="currentColor"
      className={cn(
        'transition-transform duration-300 ease-out motion-reduce:transition-none',
        !open && 'translate-x-[8px]',
      )}
    />
  </svg>
)

/** Undo, redo and clear: everything that changes the past. */
function HistoryButtons() {
  const undo = useEditor((state) => state.undo)
  const redo = useEditor((state) => state.redo)
  const canUndo = useEditor((state) => state.history.past.length > 0)
  const canRedo = useEditor((state) => state.history.future.length > 0)
  const blank = useEditor((state) => isBlank(state.design))
  const { clear } = useCommands()
  return (
    <div className="flex shrink-0 items-center">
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
      <span className="contents max-md:hidden">
        <Tooltip label="Clear canvas" keys="⇧ ⌘ ⌫" side="bottom">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Clear canvas"
            disabled={blank}
            onClick={clear}
          >
            <Eraser />
          </Button>
        </Tooltip>
      </span>
    </div>
  )
}

type TopBarProps = {
  leftOpen: boolean
  onToggleLeft: () => void
  onPreview: () => void
  output: Export
  choosing: boolean
  onChoosingChange: (choosing: boolean) => void
}

/** The project and its past on the left, its size in the middle, the way out on the right. */
export function TopBar({
  leftOpen,
  onToggleLeft,
  onPreview,
  output,
  choosing,
  onChoosingChange,
}: TopBarProps) {
  return (
    <header className="flex h-10 items-center gap-2 xl:grid xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <div className="flex min-w-0 items-center gap-1 md:gap-1.5">
        <Tooltip label="Back to home" side="bottom">
          <LogoMenu>
            <Link
              href="/"
              aria-label="ogimg home"
              className="pressable shrink-0 rounded-xl px-1.5 py-1.5"
            >
              <Logo className="max-md:hidden" />
              <LogoMark className="md:hidden" />
            </Link>
          </LogoMenu>
        </Tooltip>
        <Tooltip
          label={leftOpen ? 'Hide left panel' : 'Show left panel'}
          side="bottom"
        >
          {/* Only the icon is drawn. The area that takes the press is larger. */}
          <button
            type="button"
            aria-label="Toggle left panel"
            aria-pressed={leftOpen}
            onClick={onToggleLeft}
            className="pressable relative mx-1.5 size-[18px] shrink-0 rounded-[4px] text-muted-foreground outline-offset-4 after:absolute after:-inset-2.5 hover:text-foreground max-lg:hidden"
          >
            <DrawerIcon open={leftOpen} />
          </button>
        </Tooltip>
        <DesignsMenu />
        <SaveStatus />
        <span
          aria-hidden
          className="mx-1 h-5 w-px shrink-0 bg-hairline max-xl:hidden"
        />
        <HistoryButtons />
      </div>
      <div className="max-xl:hidden">
        <SizeMenu quiet />
      </div>
      <div className="flex shrink-0 items-center justify-end max-xl:ml-auto">
        <span className="contents max-md:hidden">
          <SoundMenu />
        </span>
        <span className="contents max-sm:hidden">
          <ThemeToggle />
        </span>
        <Button
          variant="secondary"
          onClick={onPreview}
          aria-label="Preview"
          className="mr-2.5 ml-1.5 rounded-full max-md:hidden"
        >
          <Eye /> Preview
        </Button>
        <ExportButton
          output={output}
          open={choosing}
          onOpenChange={onChoosingChange}
        />
      </div>
    </header>
  )
}
