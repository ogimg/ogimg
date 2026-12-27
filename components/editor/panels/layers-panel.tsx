'use client'

import {
  ArrowUpRight,
  Blocks,
  ChevronRight,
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
  Signature,
  Square,
  Type,
  Unlock,
} from 'lucide-react'
import { Reorder } from 'motion/react'
import { type MouseEvent, type ReactNode, useState } from 'react'
import { type Unit, unitsOf } from '@/lib/editor/groups'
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
    scribble: Signature,
    step: Hash,
    redact: Grid3x3,
  }[layer.type]
}

export const layerTitle = (layer: Layer) =>
  layer.type === 'text' ? layer.text.replace(/\s+/g, ' ') || 'Text' : layer.name

const rowButton =
  'grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-foreground/[0.07] hover:text-foreground'

const quietButton =
  'opacity-0 focus-visible:opacity-100 group-hover/row:opacity-100'

/** Adds to the selection with a modifier key, and replaces it without one. */
function useChoose() {
  const store = useEditorStore()
  return (event: MouseEvent, ids: string[], selected: boolean) => {
    const { selection, select, setTool } = store.getState()
    setTool('select')
    if (event.shiftKey || event.metaKey || event.ctrlKey)
      select(
        selected
          ? selection.filter((id) => !ids.includes(id))
          : [...selection, ...ids],
      )
    else select(ids)
    playSound('tick')
  }
}

type RowProps = {
  /** One layer, or everything in a group. */
  layers: Layer[]
  name: string
  icon: LucideIcon
  selected: boolean
  nested?: boolean
  onOpen: (startRenaming: () => void) => void
  onRename: (name: string) => void
  children?: ReactNode
}

/** A layer or a group: what it is, its lock and whether it shows. */
function Row({
  layers,
  name,
  icon: Icon,
  selected,
  nested,
  onOpen,
  onRename,
  children,
}: RowProps) {
  const store = useEditorStore()
  const choose = useChoose()
  const [renaming, setRenaming] = useState(false)
  const ids = layers.map((layer) => layer.id)
  const locked = layers.every((layer) => layer.locked)
  const hidden = layers.every((layer) => layer.hidden)
  const patch = (change: Partial<Layer>) => {
    store.getState().updateLayers(ids, change)
    playSound('toggle')
  }

  return (
    <div
      className={cn(
        'group/row relative flex h-11 items-center gap-1 rounded-[13px] px-1.5',
        nested && 'h-9',
        selected && 'bg-ink-soft',
        hidden && 'text-faint',
      )}
    >
      {renaming ? (
        <input
          // biome-ignore lint/a11y/noAutofocus: the person just asked to rename.
          autoFocus
          aria-label="Layer name"
          defaultValue={name}
          onFocus={(event) => event.currentTarget.select()}
          onBlur={(event) => {
            onRename(event.target.value.trim() || name)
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
          onClick={(event) => choose(event, ids, selected)}
          onDoubleClick={() => onOpen(() => setRenaming(true))}
          className="flex h-full min-w-0 flex-1 items-center gap-2.5 text-left text-[13px]"
        >
          <span
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-[10px] bg-tile text-muted-foreground',
              nested && 'size-6 rounded-[8px]',
              selected && 'bg-ink text-white dark:text-[#0a0a0b]',
            )}
          >
            <Icon className={nested ? 'size-3.5' : 'size-4'} />
          </span>
          <span className="truncate">{name}</span>
        </button>
      )}
      <button
        type="button"
        aria-label={locked ? 'Unlock layer' : 'Lock layer'}
        title={locked ? 'Unlock' : 'Lock'}
        onClick={() => patch({ locked: !locked })}
        className={cn(rowButton, !locked && quietButton)}
      >
        {locked ? (
          <Lock className="size-3.5" />
        ) : (
          <Unlock className="size-3.5" />
        )}
      </button>
      <button
        type="button"
        aria-label={hidden ? 'Show layer' : 'Hide layer'}
        title={hidden ? 'Show' : 'Hide'}
        onClick={() => patch({ hidden: !hidden })}
        className={cn(rowButton, !hidden && quietButton)}
      >
        {hidden ? (
          <EyeOff className="size-3.5" />
        ) : (
          <Eye className="size-3.5" />
        )}
      </button>
      {children}
    </div>
  )
}

function LayerRow({ layer, nested }: { layer: Layer; nested?: boolean }) {
  const store = useEditorStore()
  const selected = useEditor((state) => state.selection.includes(layer.id))
  return (
    <Row
      layers={[layer]}
      name={layerTitle(layer)}
      icon={layerIcon(layer)}
      selected={selected}
      nested={nested}
      onOpen={(rename) =>
        layer.type === 'text' ? store.getState().edit(layer.id) : rename()
      }
      onRename={(name) => store.getState().updateLayers([layer.id], { name })}
    />
  )
}

/** A group is one row. Its layers are a press away. */
function GroupRow({ unit }: { unit: Unit }) {
  const store = useEditorStore()
  const [open, setOpen] = useState(false)
  const { layers, name } = unit
  const selected = useEditor((state) =>
    layers.every((layer) => state.selection.includes(layer.id)),
  )
  return (
    <>
      <Row
        layers={layers}
        name={name}
        icon={Blocks}
        selected={selected}
        onOpen={(rename) => rename()}
        onRename={(next) =>
          store.getState().updateLayers(
            layers.map((layer) => layer.id),
            (layer) => ({
              ...layer,
              group: layer.group && { ...layer.group, name: next },
            }),
          )
        }
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? `Close ${name}` : `Open ${name}`}
          onClick={() => {
            setOpen(!open)
            playSound('toggle')
          }}
          className={rowButton}
        >
          <ChevronRight
            className={cn(
              'size-3.5 transition-transform duration-200 ease-out',
              open && 'rotate-90',
            )}
          />
        </button>
      </Row>
      {open && (
        <div className="fade-in-0 slide-in-from-top-1 mt-0.5 ml-5 grid animate-in grid-cols-[minmax(0,1fr)] border-hairline border-l pl-1.5 duration-200 ease-out">
          {[...layers].reverse().map((layer) => (
            <LayerRow key={layer.id} layer={layer} nested />
          ))}
        </div>
      )}
    </>
  )
}

export function LayersPanel() {
  const store = useEditorStore()
  const layers = useEditor((state) => state.design.layers)
  // The list reads top to bottom, the way layers stack on the canvas.
  const units = unitsOf(layers).reverse()

  if (!units.length)
    return (
      <div className="grid gap-1 rounded-[24px] bg-panel px-6 py-14 text-center shadow-panel">
        <p className="font-medium text-sm">No layers yet</p>
        <p className="text-[13px] text-muted-foreground">
          Add text or an image from the toolbar, or paste a screenshot.
        </p>
      </div>
    )

  function reorder(order: string[]) {
    const byId = new Map(units.map((unit) => [unit.id, unit]))
    const next = [...order]
      .reverse()
      .flatMap((id) => byId.get(id)?.layers.map((layer) => layer.id) ?? [])
    store.getState().setOrder(next)
  }

  return (
    <Reorder.Group
      as="div"
      axis="y"
      values={units.map((unit) => unit.id)}
      onReorder={reorder}
      onPointerDown={() => {
        // A drag may end anywhere, so listen on the window for the release.
        const { beginGesture, endGesture } = store.getState()
        beginGesture()
        window.addEventListener('pointerup', endGesture, { once: true })
        window.addEventListener('pointercancel', endGesture, { once: true })
      }}
      className="grid grid-cols-[minmax(0,1fr)] gap-1 rounded-[24px] bg-panel p-2 shadow-panel"
    >
      {units.map((unit) => (
        <Reorder.Item
          key={unit.id}
          as="div"
          value={unit.id}
          whileDrag={{ scale: 1.02, boxShadow: 'var(--float-shadow)' }}
          transition={{ duration: 0.18 }}
          className="relative rounded-[13px] bg-panel"
        >
          {unit.layers[0].group ? (
            <GroupRow unit={unit} />
          ) : (
            <LayerRow layer={unit.layers[0]} />
          )}
        </Reorder.Item>
      ))}
    </Reorder.Group>
  )
}
