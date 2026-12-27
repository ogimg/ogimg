import { gallery } from './gallery'
import type { TemplateGroup } from './kit'
import { originals } from './originals'
import { studio } from './studio'

export type { Template, TemplateGroup } from './kit'

export const templates = [...studio, ...gallery, ...originals]

export const templateGroups: TemplateGroup[] = [
  'Launch',
  'Originals',
  'Writing',
  'Portfolio',
  'Docs',
]

export const findTemplate = (id: string | null) =>
  templates.find((item) => item.id === id)
