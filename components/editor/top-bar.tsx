'use client'

import { Eraser, Eye, PanelLeft, Redo2, Undo2 } from 'lucide-react'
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

/** Undo, redo and clear: everything that changes the past. */
function HistoryButtons() {
  const undo = useEditor((state) => state.undo)
  const redo = useEditor((state) => state.redo)
  const canUndo = useEditor((state) => state.history.past.length > 0)
  const canRedo = useEditor((state) => state.history.future.length > 0)
  const blank = useEditor((state) => isBlank(state.design))
  const { clear } = useCommands()
  return (
    <div className="flex items-center">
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

/** The project on the left, its history in the middle, the way out on the right. */
export function TopBar({
  leftOpen,
  onToggleLeft,
  onPreview,
  output,
  choosing,
  onChoosingChange,
}: TopBarProps) {
  return (
    <header className="flex h-10 items-center gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr]">
      <div className="flex min-w-0 items-center gap-1 md:gap-1.5">
        <Tooltip label="Back to home" side="bottom">
          <LogoMenu>
            <Link
              href="/"
              aria-label="ogimg home"
              className="pressable rounded-xl px-1.5 py-1.5"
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
        <SaveStatus />
      </div>
      <div className="max-lg:ml-auto">
        <HistoryButtons />
      </div>
      <div className="flex shrink-0 items-center justify-end">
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
