/** What people can find something by. */
export type Findable = {
  name: string
  /** Other words people look for it with. */
  also?: string
}

/** How well a name fits what was typed. Lower is better. */
function rankOf(whole: string, title: string, others: string[]) {
  if (title === whole) return 0
  // The words that fit a thing best are listed first.
  const other = others.indexOf(whole)
  if (other >= 0) return 1 + other / others.length
  if (title.startsWith(whole)) return 2
  if (title.includes(` ${whole}`)) return 3
  return title.includes(whole) ? 4 : 5
}

/**
 * The things whose name, or another word for them, holds every word typed.
 * The same name comes first, then names that start with it, then the rest.
 */
export function search<Item>(
  items: Item[],
  query: string,
  textOf: (item: Item) => Findable,
) {
  const typed = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const whole = typed.join(' ')
  if (!whole) return []
  return items
    .flatMap((item) => {
      const { name, also = '' } = textOf(item)
      const title = name.toLowerCase()
      const other = also.toLowerCase()
      return typed.every((word) => title.includes(word) || other.includes(word))
        ? [{ item, rank: rankOf(whole, title, other.split(' ')) }]
        : []
    })
    .sort((one, two) => one.rank - two.rank)
    .map(({ item }) => item)
}
