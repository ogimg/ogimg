export const layoutNames = {
  sections: 'Sections',
  page: 'Page',
  drafting: 'Drafting',
  hairline: 'Hairline',
  rails: 'Rails',
  corners: 'Corners',
  split: 'Split',
  ledger: 'Ledger',
  columns: 'Columns',
  frame: 'Frame',
  panels: 'Panels',
  baseline: 'Baseline',
  compass: 'Compass',
}

export type LayoutId = keyof typeof layoutNames
export const layoutIds = Object.keys(layoutNames) as LayoutId[]
export const isLayout = (id: string): id is LayoutId =>
  Object.hasOwn(layoutNames, id)

export type LayoutSettings = {
  style: 'solid' | 'dashed' | 'dotted'
  weight: number
  spacing: number
  opacity: number
  margin: number
}

export function layoutDefaults(id: LayoutId): LayoutSettings {
  return {
    style: id === 'hairline' || id === 'panels' ? 'dashed' : 'solid',
    weight: 1,
    spacing: id === 'drafting' ? 30 : 14,
    opacity: id === 'drafting' ? 56 : 34,
    margin: id === 'page' || id === 'sections' ? 7 : 10,
  }
}

export function randomLayout(current: LayoutId) {
  const choices = layoutIds.filter((id) => id !== current)
  return choices[Math.floor(Math.random() * choices.length)]
}
