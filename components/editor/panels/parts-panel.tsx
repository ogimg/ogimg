'use client'

import {
  Captions,
  LayoutPanelTop,
  type LucideIcon,
  MousePointerClick,
  Quote,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Card, Tile, TileGrid } from '@/components/fields'
import {
  type Part,
  type PartGroup,
  partGroups,
  parts,
  previewPart,
} from '@/lib/editor/parts'
import type { Design } from '@/lib/editor/types'
import { useEditor, useEditorStore } from '../context'
import { useCommands } from '../use-commands'

const groupIcons: Record<PartGroup, LucideIcon> = {
  Words: Captions,
  Proof: Quote,
  Actions: MousePointerClick,
  Cards: LayoutPanelTop,
}

/** The component on the design's own backdrop, so what you see is what lands. */
function PartTile({
  part,
  look,
  onPick,
}: {
  part: Part
  /** Changes when the colors of the design do. */
  look: string
  onPick?: () => void
}) {
  const store = useEditorStore()
  const commands = useCommands()
  const [design, setDesign] = useState<Design | null>(null)

  // biome-ignore lint/correctness/useExhaustiveDependencies: `look` says when the colors change.
  useEffect(() => {
    let current = true
    previewPart(part, store.getState().design).then(
      (next) => current && setDesign(next),
    )
    return () => {
      current = false
    }
  }, [part, look, store])

  return (
    <Tile
      label={part.name}
      onSelect={() => {
        void commands.addPart(part)
        onPick?.()
      }}
    >
      {design && <DesignPreview design={design} width={240} label="" />}
    </Tile>
  )
}

/** Ready-made pieces. Each one lands as a group that stays editable. */
export function PartsPanel({ onPick }: { onPick?: () => void }) {
  const backdrop = useEditor((state) => state.design.backdrop)
  const accent = useEditor((state) => state.design.subject?.accent)
  const look = useMemo(
    () => JSON.stringify([backdrop, accent]),
    [backdrop, accent],
  )
  return (
    <div className="grid gap-2.5">
      {partGroups.map((group, index) => {
        const items = parts.filter((part) => part.group === group)
        return (
          <Card
            key={group}
            id={`parts-${group.toLowerCase()}`}
            title={group}
            icon={groupIcons[group]}
            summary={items.length}
            folded={index > 1}
          >
            <TileGrid columns={2}>
              {items.map((part) => (
                <PartTile
                  key={part.id}
                  part={part}
                  look={look}
                  onPick={onPick}
                />
              ))}
            </TileGrid>
          </Card>
        )
      })}
    </div>
  )
}
