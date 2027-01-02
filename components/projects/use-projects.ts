import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { confirm } from '@/components/ui/confirm'
import { setAssetResolver } from '@/lib/editor/assets'
import { cloneDesign } from '@/lib/editor/create'
import { exportDefaults } from '@/lib/editor/export-options'
import {
  deleteDesign,
  listDesigns,
  readAsset,
  restoreDesign,
  type SavedDesign,
  saveDesign,
} from '@/lib/editor/storage'
import { downloadBlob, exportDesign, fileName } from '@/lib/render/export'
import { playSound } from '@/lib/sound'

export type SortKey = 'updatedAt' | 'createdAt' | 'name'
export type Sort = { key: SortKey; down: boolean }

const compare = (a: SavedDesign, b: SavedDesign, key: SortKey) =>
  key === 'name'
    ? b.design.name.localeCompare(a.design.name, undefined, { numeric: true })
    : a[key] - b[key]

const count = (total: number) =>
  total === 1 ? '1 project' : `${total} projects`

/** Every design saved in this browser, with what can be done to them. */
export function useProjects() {
  const [saved, setSaved] = useState<SavedDesign[] | null>(null)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<Sort>({ key: 'updatedAt', down: true })
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())

  const refresh = useCallback(async () => {
    setAssetResolver(readAsset)
    setSaved(await listDesigns().catch(() => []))
  }, [])
  useEffect(() => {
    void refresh()
    // Another tab may have saved something in the meantime.
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [refresh])

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase()
    const direction = sort.down ? -1 : 1
    return (saved ?? [])
      .filter(({ design }) => design.name.toLowerCase().includes(words))
      .sort((a, b) => compare(a, b, sort.key) * direction)
  }, [saved, query, sort])

  const pick = (ids: string[]) =>
    (saved ?? []).filter(({ id }) => ids.includes(id))

  return {
    saved,
    shown,
    query,
    setQuery,
    sort,
    setSort,
    selected,
    select: (ids: string[]) => setSelected(new Set(ids)),
    toggle(id: string) {
      const next = new Set(selected)
      if (!next.delete(id)) next.add(id)
      setSelected(next)
      playSound('tick')
    },

    async rename({ design, updatedAt }: SavedDesign, name: string) {
      const next = name.trim()
      if (!next || next === design.name) return
      // A new name is not new work, so the project keeps its place.
      await saveDesign({ ...design, name: next }, updatedAt)
      await refresh()
    },

    async duplicate(ids: string[]) {
      for (const { design } of pick(ids))
        await saveDesign(cloneDesign(design, { name: `${design.name} copy` }))
      playSound('add')
      setSelected(new Set())
      await refresh()
    },

    async remove(ids: string[]) {
      const gone = pick(ids)
      if (!gone.length) return
      const one = gone.length === 1
      const sure = await confirm({
        title: one
          ? `Delete “${gone[0].design.name}”?`
          : `Delete ${count(gone.length)}?`,
        description: `${one ? 'It is' : 'They are'} only saved in this browser, so there is no other copy.`,
        action: 'Delete',
        designs: gone.map(({ design }) => design),
      })
      if (!sure) return
      for (const { id } of gone) await deleteDesign(id)
      playSound('remove')
      setSelected(new Set())
      await refresh()
      toast(
        one
          ? `Deleted ${gone[0].design.name}`
          : `Deleted ${count(gone.length)}`,
        {
          action: {
            label: 'Undo',
            onClick: async () => {
              for (const item of gone) await restoreDesign(item)
              await refresh()
            },
          },
        },
      )
    },

    async download({ design }: SavedDesign) {
      try {
        const blob = await exportDesign(design, exportDefaults)
        const name = fileName(design, 'png')
        downloadBlob(blob, name)
        toast.success(`Saved ${name}`)
        playSound('success')
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Export failed. Try again.',
        )
      }
    },
  }
}

export type Projects = ReturnType<typeof useProjects>
