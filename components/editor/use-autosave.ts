import { useEffect, useState } from 'react'
import { saveDesign } from '@/lib/editor/storage'
import type { Design } from '@/lib/editor/types'
import { useEditorStore } from './context'

export type SaveState = 'saved' | 'saving' | 'failed'

/** Saves shortly after each edit, and at once when the tab goes away. */
export function useAutosave(): SaveState {
  const store = useEditorStore()
  const [state, setState] = useState<SaveState>('saved')

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let pending: Design | null = null

    function flush() {
      clearTimeout(timer)
      if (!pending) return
      const design = pending
      pending = null
      saveDesign(design).then(
        () => !pending && setState('saved'),
        () => setState('failed'),
      )
    }

    const stop = store.subscribe((next, previous) => {
      if (next.design === previous.design) return
      // Opening another design is not an edit.
      if (next.design.id !== previous.design.id) {
        flush()
        return
      }
      pending = next.design
      setState('saving')
      clearTimeout(timer)
      timer = setTimeout(flush, 500)
    })
    window.addEventListener('pagehide', flush)
    return () => {
      stop()
      flush()
      window.removeEventListener('pagehide', flush)
    }
  }, [store])

  return state
}
