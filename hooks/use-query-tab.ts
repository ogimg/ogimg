'use client'

import { useCallback, useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('popstate', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('popstate', listener)
  }
}

/**
 * A tab that is written in the address as `?key=tab`, so a refresh or a shared
 * link opens the same one. The first tab needs no mention. The address also
 * points at the section with the id `key`, for whoever follows the link.
 */
export function useQueryTab<T extends string>(key: string, tabs: readonly T[]) {
  const [first] = tabs
  const read = () => {
    const asked = new URLSearchParams(window.location.search).get(key)
    return tabs.find((tab) => tab.toLowerCase() === asked) ?? first
  }
  // The server cannot see the address of a static page, so it shows the first.
  const tab = useSyncExternalStore(subscribe, read, () => first)

  const setTab = useCallback(
    (next: T) => {
      const url = new URL(window.location.href)
      if (next === first) url.searchParams.delete(key)
      else url.searchParams.set(key, next.toLowerCase())
      url.hash = next === first ? '' : key
      // Replaced, not added: the back button should leave the page.
      window.history.replaceState(null, '', url)
      for (const listener of listeners) listener()
    },
    [key, first],
  )
  return [tab, setTab] as const
}
