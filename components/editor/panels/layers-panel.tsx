'use client'

import {
  ArrowUpRight,
  Circle,
  Eye,
  EyeOff,
  Grid3x3,
  Hash,
  ImageIcon,
  Lock,
  type LucideIcon,
  Pencil,
  Shapes,
  Square,
  Type,
  Unlock,
} from 'lucide-react'
import { Reorder } from 'motion/react'
import { useState } from 'react'
import type { Layer } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { useEditor, useEditorStore } from '../context'

export function layerIcon(layer: Layer): LucideIcon {
  if (layer.type === 'shape')
    return {
      rect: Square,
      ellipse: Circle,
      line: ArrowUpRight,
      arrow: ArrowUpRight,
    }[layer.shape]
  return {
    text: Type,
    image: ImageIcon,
    draw: Pencil,
    mark: Shapes,
    step: Hash,
    redact: Grid3x3,
  }[layer.type]
}

export const layerTitle = (layer: Layer) =>
  layer.type === 'text' ? layer.text.replace(/\s+/g, ' ') || 'Text' : layer.name

const rowButton =
  'grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-foreground/[0.07] hover:text-foreground'

function LayerRow({ layer, selected }: { layer: Layer; selected: boolean }) {
  const store = useEditorStore()
  const [renaming, setRenaming] = useState(false)
  const Icon = layerIcon(layer)
  const patch = (change: Partial<Layer>) =>
    store.getState().updateLayers([layer.id], change)

  return (
    <Reorder.Item
      as="div"
      value={layer.id}
      whileDrag={{ scale: 1.02, boxShadow: 'var(--float-shadow)' }}
      transition={{ duration: 0.18 }}
      className={cn(
        'group relative flex h-11 items-center gap-1 rounded-[13px] bg-panel pr-1.5 pl-1.5',
        selected && 'bg-ink-soft',
        layer.hidden && 'text-faint',
      )}
    >
      {renaming ? (
        <input
          // biome-ignore lint/a11y/noAutofocus: the person just asked to rename.
          autoFocus
          aria-label="Layer name"
          defaultValue={layer.name}
          onFocus={(event) => event.currentTarget.select()}
          onBlur={(event) => {
            patch({ name: event.target.value.trim() || layer.name })
            setRenaming(false)
          }}
          onKeyDown={(event) => {
            event.stopPropagation()
            if (event.key === 'Enter') event.currentTarget.blur()
            if (event.key === 'Escape') setRenaming(false)
          }}
          className="h-8 min-w-0 flex-1 rounded-lg bg-tile px-2.5 text-[13px]"
        />
      ) : (
        <button
          type="button"
          aria-pressed={selected}
          onClick={(event) => {
            const { selection, select, setTool } = store.getState()
            setTool('select')
            if (event.shiftKey || event.metaKey || event.ctrlKey)
              select(
                selected
                  ? selection.filter((id) => id !== layer.id)
                  : [...selection, layer.id],
              )
            else select([layer.id])
            playSound('tick')
          }}
          onDoubleClick={() =>
            layer.type === 'text'
              ? store.getState().edit(layer.id)
              : setRenaming(true)
          }
          className="flex h-full min-w-0 flex-1 items-center gap-2.5 text-left text-[13px]"
        >
          <span
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-[10px] bg-tile text-muted-foreground',
              selected && 'bg-ink text-white dark:text-[#0a0a0b]',
            )}
          >
            <Icon className="size-4" />
          </span>
          <span className="truncate">{layerTitle(layer)}</span>
        </button>
      )}
      <button
        type="button"
        aria-label={layer.locked ? 'Unlock layer' : 'Lock layer'}
        title={layer.locked ? 'Unlock' : 'Lock'}
        onClick={() => {
          patch({ locked: !layer.locked })
          playSound('toggle')
        }}
        className={cn(
          rowButton,
          !layer.locked &&
            'opacity-0 focus-visible:opacity-100 group-hover:opacity-100',
        )}
      >
        {layer.locked ? (
          <Lock className="size-3.5" />
        ) : (
          <Unlock className="size-3.5" />
        )}
      </button>
      <button
        type="button"
        aria-label={layer.hidden ? 'Show layer' : 'Hide layer'}
        title={layer.hidden ? 'Show' : 'Hide'}
        onClick={() => {
          patch({ hidden: !layer.hidden })
          playSound('toggle')
        }}
        className={cn(
          rowButton,
          !layer.hidden &&
            'opacity-0 focus-visible:opacity-100 group-hover:opacity-100',
        )}
      >
        {layer.hidden ? (
          <EyeOff className="size-3.5" />
        ) : (
          <Eye className="size-3.5" />
        )}
      </button>
    </Reorder.Item>
  )
}

export function LayersPanel() {
  const store = useEditorStore()
  const layers = useEditor((state) => state.design.layers)
  const selection = useEditor((state) => state.selection)
  // The list reads top to bottom, the way layers stack on the canvas.
  const rows = [...layers].reverse()

  if (!rows.length)
    return (
      <div className="grid gap-1 rounded-[24px] bg-panel px-6 py-14 text-center shadow-panel">
        <p className="font-medium text-sm">No layers yet</p>
        <p className="text-[13px] text-muted-foreground">
          Add text or an image from the toolbar, or paste a screenshot.
        </p>
      </div>
    )

  return (
    <Reorder.Group
      as="div"
      axis="y"
      values={rows.map((layer) => layer.id)}
      onReorder={(ids: string[]) =>
        store.getState().setOrder([...ids].reverse())
      }
      onPointerDown={() => {
        // A drag may end anywhere, so listen on the window for the release.
        const { beginGesture, endGesture } = store.getState()
        beginGesture()
        window.addEventListener('pointerup', endGesture, { once: true })
        window.addEventListener('pointercancel', endGesture, { once: true })
      }}
      className="grid grid-cols-[minmax(0,1fr)] gap-1 rounded-[24px] bg-panel p-2 shadow-panel"
    >
      {rows.map((layer) => (
        <LayerRow
          key={layer.id}
          layer={layer}
          selected={selection.includes(layer.id)}
        />
      ))}
    </Reorder.Group>
  )
}
