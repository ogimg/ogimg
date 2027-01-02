import { useEffect, useState } from 'react'
import { listSites, type SavedSite, subscribeSites } from '@/lib/editor/storage'

/** The last list, so the panel opens with it and nothing moves down. */
let known: SavedSite[] = []

/** Every website opened in this browser, most recent first. */
export function useSites() {
  const [sites, setSites] = useState(known)
  useEffect(() => {
    let current = true
    const read = () =>
      listSites()
        .catch(() => [])
        .then((next) => {
          known = next
          if (current) setSites(next)
        })
    void read()
    const stop = subscribeSites(read)
    return () => {
      current = false
      stop()
    }
  }, [])
  return sites
}
