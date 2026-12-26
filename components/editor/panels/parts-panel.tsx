'use client'

import {
  Captions,
  LayoutPanelTop,
  type LucideIcon,
  MousePointerClick,
  Quote,
  Signature,
} from 'lucide-react'
import { Card, TileGrid } from '@/components/fields'
import { type PartGroup, partGroups, parts } from '@/lib/editor/parts'
import { PartTile, useLook } from './part-tile'

const groupIcons: Record<PartGroup, LucideIcon> = {
  Words: Captions,
  Proof: Quote,
  Actions: MousePointerClick,
  Cards: LayoutPanelTop,
  Notes: Signature,
}

/** Ready-made pieces. Each one lands as a group that stays editable. */
export function PartsPanel({ onPick }: { onPick?: () => void }) {
  const look = useLook()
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
            folded={index > 2}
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
