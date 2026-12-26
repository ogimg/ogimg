import {
  type Alignment,
  alignBoxes,
  boundsToBox,
  unionBounds,
} from './geometry'
import type { Layer, Size } from './types'

/** Every id, plus the ids of the layers grouped with them. */
export function withGroups(layers: Layer[], ids: string[]): string[] {
  const chosen = new Set(ids)
  const groups = new Set(
    layers.flatMap(({ id, group }) =>
      group && chosen.has(id) ? [group.id] : [],
    ),
  )
  return layers
    .filter(
      ({ id, group }) => chosen.has(id) || (group && groups.has(group.id)),
    )
    .map(({ id }) => id)
}

/**
 * What a press on a layer picks: its whole group, unless the person has
 * already stepped inside that group or holds the command key.
 */
export function pickedBy(hit: Layer, layers: Layer[], selection: string[]) {
  if (!hit.group) return [hit.id]
  const single =
    selection.length === 1 && layers.find(({ id }) => id === selection[0])
  const inside = single && single.group?.id === hit.group.id
  return inside ? [hit.id] : withGroups(layers, [hit.id])
}

/** The group a selection consists of, when it is exactly one whole group. */
export function wholeGroup(layers: Layer[], ids: string[]) {
  const first = layers.find(({ id }) => id === ids[0])?.group
  if (!first) return null
  const members = layers.filter(({ group }) => group?.id === first.id)
  const same =
    members.length === ids.length && members.every(({ id }) => ids.includes(id))
  return same ? { ...first, members } : null
}

/** Ties layers together and stacks them next to each other. */
export function groupLayers(
  layers: Layer[],
  ids: string[],
  group: NonNullable<Layer['group']>,
): Layer[] {
  const chosen = new Set(ids)
  const top = layers.findLastIndex(({ id }) => chosen.has(id))
  const members = layers
    .filter(({ id }) => chosen.has(id))
    .map((layer) => ({ ...layer, group }))
  return layers.flatMap((layer, index) => {
    if (index === top) return members
    return chosen.has(layer.id) ? [] : [layer]
  })
}

export function ungroupLayers(layers: Layer[], ids: string[]): Layer[] {
  const chosen = new Set(withGroups(layers, ids))
  return layers.map((layer) =>
    chosen.has(layer.id) ? { ...layer, group: undefined } : layer,
  )
}

/** Copies keep belonging together, but not to the group they came from. */
export function renameGroups(layers: Layer[], createId: () => string): Layer[] {
  const names = new Map<string, string>()
  return layers.map((layer) => {
    if (!layer.group) return layer
    const id = names.get(layer.group.id) ?? createId()
    names.set(layer.group.id, id)
    return { ...layer, group: { ...layer.group, id } }
  })
}

export type Unit = { id: string; name: string; layers: Layer[] }

/** The stack as a person thinks of it: loose layers and whole groups. */
export function unitsOf(layers: Layer[]): Unit[] {
  const units: Unit[] = []
  for (const layer of layers) {
    const last = units.at(-1)
    const { group } = layer
    if (group && last?.layers[0].group?.id === group.id) last.layers.push(layer)
    else
      units.push({
        id: group ? `${group.id}:${layer.id}` : layer.id,
        name: group?.name ?? layer.name,
        layers: [layer],
      })
  }
  return units
}

/** Aligns layers, treating each group as a single piece. */
export function alignLayers(
  layers: Layer[],
  alignment: Alignment,
  canvas: Size,
): Layer[] {
  const pieces = new Map<string, Layer[]>()
  for (const layer of layers) {
    const key = layer.group?.id ?? layer.id
    pieces.set(key, [...(pieces.get(key) ?? []), layer])
  }
  const list = [...pieces.values()]
  const boxes = list.map((piece) =>
    piece.length > 1 ? boundsToBox(unionBounds(piece)) : piece[0],
  )
  const targets = alignBoxes(boxes, alignment, canvas)
  return list.flatMap((piece, index) => {
    const dx = targets[index].x - boxes[index].x
    const dy = targets[index].y - boxes[index].y
    return piece.map((layer) => ({
      ...layer,
      x: layer.x + dx,
      y: layer.y + dy,
    }))
  })
}
