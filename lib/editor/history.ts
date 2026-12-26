/** Undo history for any immutable document. */
export type History<T> = {
  past: T[]
  present: T
  future: T[]
  mergeKey: string | null
  editedAt: number
}

const limit = 80
const mergeWindow = 700

export const createHistory = <T>(present: T): History<T> => ({
  past: [],
  present,
  future: [],
  mergeKey: null,
  editedAt: 0,
})

/**
 * Records an edit. Edits that share a merge key and arrive close together,
 * such as a slider being dragged, become a single undo step.
 */
export function record<T>(
  history: History<T>,
  next: T,
  mergeKey: string | null = null,
  now = Date.now(),
): History<T> {
  if (Object.is(history.present, next)) return history
  const merge =
    mergeKey !== null &&
    history.mergeKey === mergeKey &&
    now - history.editedAt < mergeWindow
  return {
    past: merge
      ? history.past
      : [...history.past, history.present].slice(-limit),
    present: next,
    future: [],
    mergeKey,
    editedAt: now,
  }
}

export function undo<T>(history: History<T>): History<T> {
  const previous = history.past.at(-1)
  if (previous === undefined) return history
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
    mergeKey: null,
    editedAt: 0,
  }
}

export function redo<T>(history: History<T>): History<T> {
  const next = history.future[0]
  if (next === undefined) return history
  return {
    past: [...history.past, history.present],
    present: next,
    future: history.future.slice(1),
    mergeKey: null,
    editedAt: 0,
  }
}
