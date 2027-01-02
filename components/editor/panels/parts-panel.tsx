'use client'

import {
  Captions,
  ChartSpline,
  CodeXml,
  Droplet,
  GitPullRequest,
  LayoutPanelTop,
  type LucideIcon,
  MousePointerClick,
  Palette,
  Quote,
  Rocket,
  Signature,
} from 'lucide-react'
import { useState } from 'react'
import { Card, Segmented, TileGrid } from '@/components/fields'
import {
  type Finish,
  type PartGroup,
  partGroups,
  parts,
} from '@/lib/editor/parts'
import { PartTile, useLook } from './part-tile'

const groupIcons: Record<PartGroup, LucideIcon> = {
  Words: Captions,
  Proof: Quote,
  Actions: MousePointerClick,
  Cards: LayoutPanelTop,
  Notes: Signature,
  Glass: Droplet,
  GitHub: GitPullRequest,
  Graphs: ChartSpline,
  Code: CodeXml,
  Design: Palette,
  Launch: Rocket,
}

/** Ready-made pieces. Each one lands as a group that stays editable. */
export function PartsPanel({ onPick }: { onPick?: () => void }) {
  const look = useLook()
  const [finish, setFinish] = useState<Finish>('solid')
  return (
    <div className="grid gap-2.5">
      <div className="pane p-2">
        <Segmented
          label="Made of"
          value={finish}
          options={[
            { value: 'solid', label: 'Solid' },
            { value: 'glass', label: 'Liquid glass' },
          ]}
          onChange={setFinish}
        />
      </div>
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
                  finish={finish}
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
