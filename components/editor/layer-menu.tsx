'use client'

import {
  Copy,
  Group,
  Lock,
  MoveDown,
  MoveUp,
  Trash2,
  Ungroup,
  Unlock,
} from 'lucide-react'
import type { ReactNode } from 'react'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/menu'
import { wholeGroup } from '@/lib/editor/groups'
import { useEditor, useEditorStore } from './context'
import type { Commands } from './use-commands'

/** What a right-click on the canvas offers. */
export function LayerMenu({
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
  const grouped = useEditor(
    (state) => wholeGroup(state.design.layers, state.selection) !== null,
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
        {grouped ? (
          <ContextMenuItem onSelect={commands.ungroup} keys="⇧ ⌘ G">
            <Ungroup /> Ungroup
          </ContextMenuItem>
        ) : (
          <ContextMenuItem
            disabled={selection.length < 2}
            onSelect={commands.group}
            keys="⌘ G"
          >
            <Group /> Group
          </ContextMenuItem>
        )}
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
