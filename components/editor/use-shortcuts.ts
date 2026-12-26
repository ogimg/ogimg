import { useEffect } from 'react'
import type { Tool } from '@/lib/editor/types'
import { useEditorStore, useViewStore } from './context'
import type { Commands } from './use-commands'

const toolKeys: Record<string, Tool> = {
  v: 'select',
  h: 'hand',
  t: 'text',
  r: 'rect',
  o: 'ellipse',
  l: 'line',
  a: 'arrow',
  p: 'pen',
  m: 'highlighter',
  n: 'step',
  b: 'redact',
}

/** With Shift held, these remix the backdrop. */
const mixKeys: Record<string, 'colors' | 'layout' | 'all'> = {
  c: 'colors',
  l: 'layout',
  r: 'all',
}

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  target.matches('input, textarea, select, [contenteditable="true"]')

type Options = {
  commands: Commands
  /** Off while a dialog is open. */
  enabled: boolean
  /** Saves the file in the chosen format. */
  onExport: () => void
  onCopyImage: () => void
  onChooseFormat: () => void
  onPickImage: () => void
  onAskForLink: () => void
}

export function useShortcuts({
  commands,
  enabled,
  onExport,
  onCopyImage,
  onChooseFormat,
  onPickImage,
  onAskForLink,
}: Options) {
  const store = useEditorStore()
  const view = useViewStore()

  useEffect(() => {
    if (!enabled) return

    function withCommand(event: KeyboardEvent, key: string) {
      const { undo, redo, select, design, selection, reorder } =
        store.getState()
      const actions: Record<string, () => void> = {
        z: event.shiftKey ? redo : undo,
        y: redo,
        d: commands.duplicate,
        g: event.shiftKey ? commands.ungroup : commands.group,
        a: () =>
          select(
            design.layers
              .filter((l) => !l.hidden && !l.locked)
              .map((l) => l.id),
          ),
        e: event.shiftKey ? onChooseFormat : onExport,
        ...(event.shiftKey && { Backspace: commands.clear, c: onCopyImage }),
        ']': () => reorder(selection, event.shiftKey ? 'front' : 'forward'),
        '[': () => reorder(selection, event.shiftKey ? 'back' : 'backward'),
        '0': view.getState().setFit,
        '1': () => view.getState().zoomTo(1),
        '=': () => view.getState().zoomTo(view.getState().zoom * 1.25),
        '-': () => view.getState().zoomTo(view.getState().zoom / 1.25),
      }
      const action = actions[key]
      if (!action) return
      event.preventDefault()
      action()
    }

    function onKeyDown(event: KeyboardEvent) {
      if (isTyping(event.target) || event.defaultPrevented) return
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      if (event.metaKey || event.ctrlKey) {
        withCommand(event, key === '}' ? ']' : key === '{' ? '[' : key)
        return
      }
      const focused = event.target as HTMLElement
      if (focused.closest?.('[role="menu"], [role="listbox"], [role="dialog"]'))
        return
      const { selection, setTool, select, tool, edit, design } =
        store.getState()
      // Sliders and segmented controls keep the arrow keys for themselves.
      const ownsArrows = focused.closest?.('[role="slider"], [role="radio"]')
      const arrow = ownsArrows ? undefined : arrows[key]
      if (arrow && selection.length) {
        event.preventDefault()
        const step = event.shiftKey ? 10 : 1
        commands.nudge(arrow[0] * step, arrow[1] * step)
      } else if (key === 'Backspace' || key === 'Delete') {
        event.preventDefault()
        commands.remove()
      } else if (key === 'Escape') {
        if (tool !== 'select') setTool('select')
        else select([])
      } else if (
        key === 'Enter' &&
        selection.length === 1 &&
        focused === document.body
      ) {
        const layer = design.layers.find((item) => item.id === selection[0])
        if (layer?.type === 'text') {
          event.preventDefault()
          edit(layer.id)
        }
      } else if (key === 'i') {
        onPickImage()
      } else if (key === 'w') {
        event.preventDefault()
        onAskForLink()
      } else if (event.shiftKey && mixKeys[key]) {
        event.preventDefault()
        commands.mixBackdrop(mixKeys[key])
      } else if (toolKeys[key] && !event.altKey && !event.shiftKey) {
        event.preventDefault()
        setTool(toolKeys[key])
      }
    }

    function onCopy(event: ClipboardEvent) {
      if (isTyping(event.target) || window.getSelection()?.toString()) return
      if (!commands.copy()) return
      event.preventDefault()
      if (event.type === 'cut') commands.remove()
    }

    function onPaste(event: ClipboardEvent) {
      if (isTyping(event.target)) return
      event.preventDefault()
      commands.paste(event.clipboardData)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('copy', onCopy)
    window.addEventListener('cut', onCopy)
    window.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('copy', onCopy)
      window.removeEventListener('cut', onCopy)
      window.removeEventListener('paste', onPaste)
    }
  }, [
    enabled,
    commands,
    store,
    view,
    onExport,
    onCopyImage,
    onChooseFormat,
    onPickImage,
    onAskForLink,
  ])
}
