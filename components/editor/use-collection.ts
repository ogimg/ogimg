import { useEffect, useState } from 'react'

const collections = new Map<string, Promise<unknown[]>>()

async function fetchList(url: string): Promise<unknown[]> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} answered ${response.status}.`)
  return response.json()
}

/**
 * A long list that is only loaded once a menu needs it, and then kept. Without
 * a connection it stays empty, and what comes with the editor still works.
 */
export function useCollection<Item>(url: string) {
  const [items, setItems] = useState<Item[]>([])
  useEffect(() => {
    let shown = true
    const list = collections.get(url) ?? fetchList(url)
    collections.set(url, list)
    list
      .then((loaded) => shown && setItems(loaded as Item[]))
      .catch(() => collections.delete(url))
    return () => {
      shown = false
    }
  }, [url])
  return items
}
