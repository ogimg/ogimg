'use client'

import { useTheme } from 'next-themes'
import { useEffect, useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Tile } from '@/components/fields'
import { defaultBackdrop } from '@/lib/editor/create'
import { type Finish, type Part, previewPart } from '@/lib/editor/parts'
import type { Design } from '@/lib/editor/types'
import { useEditor, useEditorStore } from '../context'
import { useCommands } from '../use-commands'

/** Changes when the colors of the design do. */
export function useLook() {
  const backdrop = useEditor((state) => state.design.backdrop)
  const accent = useEditor((state) => state.design.subject?.accent)
  return useMemo(() => JSON.stringify([backdrop, accent]), [backdrop, accent])
}

/** The component on the design's own backdrop, so what you see is what lands. */
export function PartTile({
  part,
  look = '',
  plain = false,
  finish = 'solid',
  onPick,
}: {
  part: Part
  /** Changes when the colors of the design do. */
  look?: string
  /** On the menu itself, for small things a busy backdrop would swallow. */
  plain?: boolean
  finish?: Finish
  onPick?: () => void
}) {
  const store = useEditorStore()
  const commands = useCommands()
  const dark = useTheme().resolvedTheme === 'dark'
  const [design, setDesign] = useState<Design | null>(null)

  // biome-ignore lint/correctness/useExhaustiveDependencies: `look` says when the colors change.
  useEffect(() => {
    let current = true
    const own = store.getState().design
    const color = dark ? '#232328' : '#f3f3f6'
    const shown = plain
      ? { ...own, backdrop: { ...defaultBackdrop, color }, layers: [] }
      : own
    previewPart(part, shown, { finish }).then(
      (next) => current && setDesign(next),
    )
    return () => {
      current = false
    }
  }, [part, look, plain, plain && dark, finish, store])

  return (
    <Tile
      bare={plain}
      label={part.name}
      onSelect={() => {
        void commands.addPart(part, finish)
        onPick?.()
      }}
    >
      {design && <DesignPreview design={design} width={240} label="" />}
    </Tile>
  )
}
