import { gallery } from './gallery'
import { glass } from './glass'
import { ideas } from './ideas'
import type { TemplateGroup } from './kit'
import { originals } from './originals'
import { studio } from './studio'

export type { Template, TemplateGroup } from './kit'

export const templates = [
  ...glass,
  ...studio,
  ...ideas,
  ...gallery,
  ...originals,
]

export const templateGroups: TemplateGroup[] = [
  'Launch',
  'Glass',
  'Originals',
  'Writing',
  'Portfolio',
  'Docs',
]

export const findTemplate = (id: string | null) =>
  templates.find((item) => item.id === id)
